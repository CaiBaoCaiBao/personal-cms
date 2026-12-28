/**
 * 取查询参数的第一个值。
 * Next.js 的 searchParams 同名参数重复出现时会变成数组，这里统一规整成单个字符串。
 */
export function firstParam(value?: string | string[]): string | undefined {
    return Array.isArray(value) ? value[0] : value;
}

/** URL 查询参数补丁：有值写入，空值删除 */
export type SearchParamPatch = Record<string, string | undefined>;

type SearchParamSource = string | URLSearchParams | { toString(): string };

type ReplaceRouter = {
    replace: (href: string, options?: { scroll?: boolean }) => void;
};

export type ReplaceParamsOptions = {
    pathname: string;
    patch: SearchParamPatch;
    /** SSR 或测试时的回退查询串；浏览器端优先读 location.search */
    search?: SearchParamSource;
    scroll?: boolean;
};

function toSearchString(source?: SearchParamSource): string {
    if (!source) return "";
    if (typeof source === "string") return source;
    return source.toString();
}

function resolveCurrentSearch(fallback?: SearchParamSource): string {
    if (typeof window !== "undefined") {
        return window.location.search;
    }
    return toSearchString(fallback);
}

/** 合并当前查询串与补丁，返回新的 URLSearchParams */
export function applySearchParamPatch(
    current: SearchParamSource,
    patch: SearchParamPatch,
): URLSearchParams {
    const params = new URLSearchParams(toSearchString(current).replace(/^\?/, ""));
    for (const [key, value] of Object.entries(patch)) {
        if (value) params.set(key, value);
        else params.delete(key);
    }
    return params;
}

/** 把 pathname 和查询参数拼成 href */
export function buildSearchHref(
    pathname: string,
    params: URLSearchParams | string,
): string {
    const query = typeof params === "string"
        ? params.replace(/^\?/, "")
        : params.toString();
    return query ? `${pathname}?${query}` : pathname;
}

/**
 * 局部更新当前 URL 查询参数，并用 router.replace 写回。
 * 浏览器端优先读取 location.search，避免防抖回调拿到过期的 searchParams。
 */
export function replaceParams(
    router: ReplaceRouter,
    options: ReplaceParamsOptions,
): void {
    const { pathname, patch, search, scroll = false } = options;
    const next = applySearchParamPatch(resolveCurrentSearch(search), patch);
    router.replace(buildSearchHref(pathname, next), { scroll });
}
