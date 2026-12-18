import "server-only";
import { z } from "zod";
import { serverEnvConfig } from "@/config/server-env.config";
import { Module } from "@/type/globals.type";
import { Result, ClientError } from "./result";
import { toAppError } from "../errors/server";
import { AppError } from "../errors";

function toClientError(error: AppError): ClientError {
    return {
        message: error.message,
        code: error.code,
        status: error.status,
        module: error.module,
        except: error.except,
        details: error.details,
        errorId: error.errorId,
        timestamp: error.timestamp,
    };
}

type HandlerConfig<Input, Output, Form> = {
    module: Module;
    schema?: z.ZodType<Input, Form>;
    handler: (input: Input) => Promise<Result<Output>>;
}

export function actionHandler<Input, Output, Form>(
    config: HandlerConfig<Input, Output, Form>,
): (input: Form) => Promise<Result<Output>> {
    return async (input: Form) => {
        const { module, schema, handler } = config;
        try {
            const parsed = schema ? schema.parse(input) : input as unknown as Input;
            return await handler(parsed);
        } catch (error) {
            const appError = toAppError(error, module);
            const clientError = toClientError(appError);
            if (!serverEnvConfig.node.isPro) {
                console.error(clientError, error);
            }
            return {
                ok: false,
                error: clientError,
                message: appError.message,
            };
        }
    }
}