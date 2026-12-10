import { NextRequest } from "next/server";

/** 将 URL searchParams 转为普通对象（同名参数保留最后一个）。 */
export function searchParamsObject(
    req: NextRequest
): Record<string, string> {
    return Object.fromEntries(req.nextUrl.searchParams.entries());
}

export { toSearchParams } from "./to-search-params";
