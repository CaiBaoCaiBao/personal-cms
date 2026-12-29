import "server-only";
import type { NextRequest } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { BadRequestError } from "@/lib/utils/errors";
import type { Module } from "@/type/globals.type";
import { runHandler, toErrorResult, type HandlerConfig } from "./server";

type RouteParams = Record<string, string | string[]>;

/** Next.js 16 的动态路由参数是 Promise，需要先 await 再合并进输入。 */
type RouteContext<Params extends RouteParams> = {
    params: Promise<Params>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * 从 Request 取出共用 handler 需要的普通对象。
 * GET / HEAD 只合并 query 和路径参数；写请求在 JSON body 上再覆盖路径参数，
 * 避免客户端用 body 里的同名字段伪造 id。
 */
async function readRouteInput<Params extends RouteParams>(
    request: NextRequest,
    context: RouteContext<Params> | undefined,
    module: Module,
) {
    const params = context?.params ? await context.params : {};
    const query = Object.fromEntries(request.nextUrl.searchParams);
    const method = request.method.toUpperCase();

    if (method === "GET" || method === "HEAD") {
        return { ...query, ...params };
    }

    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
        return { ...query, ...params };
    }

    try {
        const body: unknown = await request.json();
        return {
            ...query,
            ...(isRecord(body) ? body : {}),
            ...params,
        };
    } catch (error) {
        throw new BadRequestError(module, "errors.validation.invalid", {
            cause: error,
        });
    }
}

/** @description 处理 Route Handler 的助手函数 */
export function routeHandler<
    Input,
    Output,
    Form,
    Params extends RouteParams = RouteParams,
>(config: HandlerConfig<Input, Output, Form>) {
    return async (
        request: NextRequest,
        context?: RouteContext<Params>,
    ): Promise<Response> => {
        let raw: unknown;

        // 读 Request 发生在 runHandler 之前。失败时先转成同一份 ErrorResult，
        // 再由 Route 作为 HTTP 出口决定 status。
        try {
            raw = await readRouteInput(request, context, config.module);
        } catch (error) {
            unstable_rethrow(error);
            const result = await toErrorResult(error, config.module);
            return Response.json(result, { status: result.error.status });
        }

        // 校验和业务失败由 runHandler 内部转成 Result，这里只负责按结果写响应。
        const result = await runHandler(config, raw);
        if (!result.ok) {
            return Response.json(result, { status: result.error.status });
        }
        return Response.json(result);
    };
}
