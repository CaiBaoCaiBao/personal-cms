import "server-only";

import {
    SqlConnectionError,
    SqlQueryError,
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
    "23502": "errors.db.requiredField",
    "23514": "errors.db.constraint",
    "22001": "errors.db.tooLong",
    "22003": "errors.db.outOfRange",
    "22007": "errors.db.invalidDatetime",
    "22008": "errors.db.datetimeOutOfRange",
    "22P02": "errors.db.invalidFormat",
};

const CONFLICT_SQLSTATE: Record<string, string> = {
    "23001": "errors.db.relatedExists",
    "23P01": "errors.db.recordConflict",
    "40001": "errors.db.retryConflict",
    "40P01": "errors.db.retryConflict",
    "55P03": "errors.db.locked",
};

const CLIENT_STRUCTURED_CODE: Record<string, { kind: "bad_request" | "not_found"; message: string }> = {
    "RUNTIME.NO_ROWS": { kind: "not_found", message: "errors.db.notFound" },
    "RUNTIME.DECODE_FAILED": { kind: "bad_request", message: "errors.db.invalidFormat" },
    "RUNTIME.ENCODE_FAILED": { kind: "bad_request", message: "errors.db.invalidFormat" },
    "RUNTIME.ARGUMENT_INVALID": { kind: "bad_request", message: "errors.db.invalidArgument" },
    "RUNTIME.TYPE_PARAMS_INVALID": { kind: "bad_request", message: "errors.db.invalidArgument" },
    "ORM.COLUMN_UNKNOWN": { kind: "bad_request", message: "errors.db.unknownColumn" },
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
        return new ConflictError(module, "errors.db.relatedDataExists", options);
    }
    if (message.includes("insert or update") || message.includes("插入或更新")) {
        return new BadRequestError(module, "errors.db.relatedMissing", options);
    }
    return new BadRequestError(module, "errors.db.relatedConstraint", options);
}

function mapSqlQueryError(error: SqlQueryError, module: Module): AppError {
    const options: ErrorOptions = { cause: error, details: queryDetails(error) };

    if (error.sqlState === "23505") {
        return new ConflictError(module, "errors.db.alreadyExists", options);
    }

    const sqlState = error.sqlState;
    if (!sqlState) {
        return new InternalError(module, "errors.db.queryFailed", options);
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
        return new GatewayTimeoutError(module, "errors.db.queryTimeout", options);
    }

    if (sqlState.startsWith("22")) {
        return new BadRequestError(module, "errors.db.invalidFormat", options);
    }

    if (sqlState.startsWith("23")) {
        return new BadRequestError(module, "errors.db.constraint", options);
    }

    return new InternalError(module, "errors.db.queryFailed", options);
}

function mapSqlConnectionError(error: SqlConnectionError, module: Module): AppError {
    const options: ErrorOptions = {
        cause: error,
        details: { sqlState: error.sqlState, transient: error.transient },
    };

    if (error.transient) {
        return new ServiceUnavailableError(module, "errors.db.unavailable", options);
    }

    return new InternalError(module, "errors.db.connectionFailed", options);
}

function mapStructuredError(error: StructuredError, module: Module): AppError {
    const options: ErrorOptions = { cause: error, details: structuredDetails(error) };

    if (error.code.startsWith("ORM.ARGUMENT_")) {
        return new BadRequestError(module, "errors.db.invalidArgument", options);
    }

    const mapped = CLIENT_STRUCTURED_CODE[error.code];
    if (mapped?.kind === "not_found") {
        return new NotFoundError(module, mapped.message, options);
    }
    if (mapped) {
        return new BadRequestError(module, mapped.message, options);
    }

    if (error.code === "DRIVER.NOT_CONNECTED") {
        return new ServiceUnavailableError(module, "errors.db.unavailable", options);
    }

    if (error.code.startsWith("CONTRACT.")) {
        return new InternalError(module, "errors.db.contractFailed", options);
    }

    if (error.code.startsWith("DRIVER.")) {
        return new InternalError(module, "errors.db.driverError", options);
    }

    return new InternalError(module, "errors.db.runtimeError", options);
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
