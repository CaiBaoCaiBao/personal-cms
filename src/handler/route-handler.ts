import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { HandlerConfig, runHandler } from "./run-handler";
import { Result } from "./result";

type RouteHandlerConfig<Input, Output, Form, Context> =
    HandlerConfig<Input, Output, Form> & {
        parseInput: (req: NextRequest, context: Context) => Form | Promise<Form>;
    };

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
