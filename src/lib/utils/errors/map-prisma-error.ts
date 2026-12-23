import "server-only";

import {
    SqlConnectionError,
    SqlQueryError,
    isUniqueConstraintViolation,
} from "@prisma/orm-family-sql/errors";
import { isStructuredError } from "@prisma/orm-postgres/runtime";
import type { StructuredError } from "@prisma/orm-framework/utils/structured-error";
import {
    BadRequestError,
    ConflictError,
    GatewayTimeoutError,
    InternalError,
    NotFoundError,
    ServiceUnavailableError,
    type AppError,
} from "./app-error";
import type { Module } from "@/type/globals.type";

type ErrorOptions = {
    cause: unknown;
    details?: unknown;
};

const BAD_REQUEST_SQLSTATE: Record<string, string> = {
    "23502": "缺少必填字段",
    "23514": "数据不满足约束",
    "22001": "字段内容超出长度限制",
    "22003": "数值超出允许范围",
    "22007": "日期或时间格式不正确",
    "22008": "日期或时间超出范围",
    "22P02": "数据格式不正确",
};

const CONFLICT_SQLSTATE: Record<string, string> = {
    "23001": "存在关联数据，无法完成操作",
    "23P01": "数据与现有记录冲突",
    "40001": "操作冲突，请重试",
    "40P01": "操作冲突，请重试",
    "55P03": "资源正在被占用，请稍后重试",
};

const CLIENT_STRUCTURED_CODE: Record<string, { kind: "bad_request" | "not_found"; message: string }> = {
    "RUNTIME.NO_ROWS": { kind: "not_found", message: "资源不存在" },
    "RUNTIME.DECODE_FAILED": { kind: "bad_request", message: "数据格式不正确" },
    "RUNTIME.ENCODE_FAILED": { kind: "bad_request", message: "数据格式不正确" },
    "RUNTIME.ARGUMENT_INVALID": { kind: "bad_request", message: "请求参数不符合要求" },
    "RUNTIME.TYPE_PARAMS_INVALID": { kind: "bad_request", message: "请求参数不符合要求" },
    "ORM.COLUMN_UNKNOWN": { kind: "bad_request", message: "查询字段无效" },
};

function queryDetails(error: SqlQueryError) {
    return {
        sqlState: error.sqlState,
        constraint: error.constraint,
        table: error.table,
        column: error.column,
    };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function structuredDetails(error: StructuredError): Record<string, unknown> {
    const extra = error.meta ?? ("details" in error && isRecord(error.details) ? error.details : undefined);
    return { ...extra, code: error.code };
}

function mapForeignKeyError(error: SqlQueryError, module: Module, options: ErrorOptions): AppError {
    const message = error.message;
    if (message.includes("update or delete") || message.includes("更新或删除")) {
        return new ConflictError(module, "存在关联数据，无法完成操作", options);
    }
    if (message.includes("insert or update") || message.includes("插入或更新")) {
        return new BadRequestError(module, "关联的数据不存在", options);
    }
    return new BadRequestError(module, "存在关联约束，无法完成操作", options);
}

function mapSqlQueryError(error: SqlQueryError, module: Module): AppError {
    const options: ErrorOptions = { cause: error, details: queryDetails(error) };

    if (isUniqueConstraintViolation(error)) {
        return new ConflictError(module, "资源已存在", options);
    }

    const sqlState = error.sqlState;
    if (!sqlState) {
        return new InternalError(module, "数据库查询失败", options);
    }

    if (sqlState === "23503") {
        return mapForeignKeyError(error, module, options);
    }

    const badRequest = BAD_REQUEST_SQLSTATE[sqlState];
    if (badRequest) {
        return new BadRequestError(module, badRequest, options);
    }

    const conflict = CONFLICT_SQLSTATE[sqlState];
    if (conflict) {
        return new ConflictError(module, conflict, options);
    }

    if (sqlState === "57014") {
        return new GatewayTimeoutError(module, "数据库查询超时", options);
    }

    if (sqlState.startsWith("22")) {
        return new BadRequestError(module, "数据格式不正确", options);
    }

    if (sqlState.startsWith("23")) {
        return new BadRequestError(module, "数据不满足约束", options);
    }

    return new InternalError(module, "数据库查询失败", options);
}

function mapSqlConnectionError(error: SqlConnectionError, module: Module): AppError {
    const options: ErrorOptions = {
        cause: error,
        details: { sqlState: error.sqlState, transient: error.transient },
    };

    if (error.transient) {
        return new ServiceUnavailableError(module, "数据库暂时不可用", options);
    }

    return new InternalError(module, "数据库连接失败", options);
}

function mapStructuredError(error: StructuredError, module: Module): AppError {
    const options: ErrorOptions = { cause: error, details: structuredDetails(error) };

    if (error.code.startsWith("ORM.ARGUMENT_")) {
        return new BadRequestError(module, "请求参数不符合要求", options);
    }

    const mapped = CLIENT_STRUCTURED_CODE[error.code];
    if (mapped?.kind === "not_found") {
        return new NotFoundError(module, mapped.message, options);
    }
    if (mapped) {
        return new BadRequestError(module, mapped.message, options);
    }

    if (error.code === "DRIVER.NOT_CONNECTED") {
        return new ServiceUnavailableError(module, "数据库暂时不可用", options);
    }

    if (error.code.startsWith("CONTRACT.")) {
        return new InternalError(module, "数据库合约校验失败", options);
    }

    if (error.code.startsWith("DRIVER.")) {
        return new InternalError(module, "数据库驱动错误", options);
    }

    return new InternalError(module, "ORM 运行时错误", options);
}

export function mapPrismaError(error: unknown, module: Module): AppError | null {
    if (SqlQueryError.is(error)) {
        return mapSqlQueryError(error, module);
    }

    if (SqlConnectionError.is(error)) {
        return mapSqlConnectionError(error, module);
    }

    if (isStructuredError(error)) {
        return mapStructuredError(error, module);
    }

    return null;
}

/** DAO 捕获后抛出：能映射则抛 AppError，否则原样抛出以便 toAppError 保留 cause。 */
export function throwMappedPrismaError(error: unknown, module: Module): never {
    throw mapPrismaError(error, module) ?? error;
}
