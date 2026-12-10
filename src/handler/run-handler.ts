import "server-only";
import { z } from "zod";
import { serverEnvConfig } from "@/config/server-env.config";
import { Module } from "@/type/globals.type";
import { toAppError } from "@/lib/server";
import { Result } from "./result";
import { toClientError } from "./to-client-error";

export type HandlerConfig<Input, Output, Form> = {
    module: Module;
    schema?: z.ZodType<Input, Form>;
    handler: (input: Input) => Promise<Result<Output>>;
}

export async function runHandler<Input, Output, Form>(
    config: HandlerConfig<Input, Output, Form>,
    input: Form,
): Promise<Result<Output>> {
    const { module, schema, handler } = config;
    try {
        const parsed = schema ? schema.parse(input) : input as unknown as Input;
        return await handler(parsed);
    } catch (error) {
        const appError = toAppError(error, module);
        const clientError = toClientError(appError);
        if (!serverEnvConfig.node.isPro) {
            console.error(clientError);
        }
        return {
            ok: false,
            error: clientError,
            message: appError.message,
        };
    }
}
