import "server-only";
import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { serverEnvConfig } from "@/config/server-env.config";
import { Module } from "@/type/globals.type";
import { toAppError } from "@/lib/server";
import { Result, toClientError } from "./result";

type HandlerConfig<Input, Output, Form> = {
    module: Module;
    schema?: z.ZodType<Input, Form>;
    handler: (input: Input) => Promise<Result<Output>>;
}

async function runHandler<Input, Output, Form>(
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

/** Server Action 适配：返回可序列化 Result。 */
export function actionHandler<Input, Output, Form = Input>(
    config: HandlerConfig<Input, Output, Form>
): (input: Form) => Promise<Result<Output>> {
    return (input) => runHandler(config, input);
}

type RouteHandlerConfig<Input, Output, Form, Context> =
    HandlerConfig<Input, Output, Form> & {
        parseInput: (req: NextRequest, context: Context) => Form | Promise<Form>;
    };

/** Route Handler 适配：校验后写 JSON，并带上 HTTP status。 */
export function routeHandler<Input, Output, Form = Input, Context = unknown>(
    config: RouteHandlerConfig<Input, Output, Form, Context>
): (req: NextRequest, context: Context) => Promise<NextResponse<Result<Output>>> {
    const { parseInput, ...handlerConfig } = config;
    return async (req, context) => {
        const input = await parseInput(req, context);
        const result = await runHandler(handlerConfig, input);
        if (!result.ok) {
            return NextResponse.json(result, { status: result.error.status });
        }
        return NextResponse.json(result);
    };
}

/** 将 URL searchParams 转为普通对象（同名参数保留最后一个）。 */
export function searchParamsObject(
    req: NextRequest
): Record<string, string> {
    return Object.fromEntries(req.nextUrl.searchParams.entries());
}
