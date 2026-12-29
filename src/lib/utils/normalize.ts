/** 归一化工具函数 */

export function normalizePath(path: string) {
    const trimmed = path.trim();
    if (!trimmed) return "";
    return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}