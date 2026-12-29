import "server-only";
import { z } from "zod";
import { unstable_rethrow } from "next/navigation";
import type { Module } from "@/type/globals.type";
import { toAppError } from "@/lib/utils/errors/server";
import type { AppError } from "@/lib/utils/errors";
import type { ClientError, ErrorResult, Result } from "./result";

function toClientError(error: AppError): ClientError {
    return {
        message: error.messageKey,
        code: error.code,
        status: error.status,
        module: error.module,
        except: error.except,
        details: error.details,
        errorId: error.errorId,
        timestamp: error.timestamp,
    };
}

/** @description 将错误转换为错误结果 */
export async function toErrorResult(
    error: unknown,
    module: Module,
): Promise<ErrorResult> {
    const appError = toAppError(error, module);
    const clientError = toClientError(appError);
    return { ok: false, error: clientError, message: clientError.message };
}


/** @description 处理器的配置类型 */
export type HandlerConfig<Input, Output, Form> = {
    module: Module;
    schema?: z.ZodType<Input, Form>;
    handler: (input: Input) => Promise<Output>;
};

/** @description 运行处理器 */
export async function runHandler<Input, Output, Form>(
    config: HandlerConfig<Input, Output, Form>,
    raw: unknown,
): Promise<Result<Output>> {
    try {
        const input = config.schema
            ? config.schema.parse(raw)
            : (raw as Input);
        const data = await config.handler(input);
        return { ok: true, data };
    } catch (error) {
        unstable_rethrow(error);
        return toErrorResult(error, config.module);
    }
}