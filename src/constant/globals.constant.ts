export const LANG = ["zh-CN", "en-US"] as const;
export const RESERVED_PATHS = new Set([
    "admin",
    "api",
    "_next",
    ...LANG,
]);