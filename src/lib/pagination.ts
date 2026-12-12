export type PageItem = number | "ellipsis";

export const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

/**
 * 生成带省略号的页码列表（0-based pageIndex）。
 */
export function buildPageItems(
    pageIndex: number,
    pageCount: number,
): PageItem[] {
    if (pageCount <= 0) return [];
    if (pageCount <= 7) {
        return Array.from({ length: pageCount }, (_, i) => i);
    }

    const pages = new Set<number>([0, pageCount - 1]);
    for (let i = pageIndex - 1; i <= pageIndex + 1; i++) {
        if (i > 0 && i < pageCount - 1) pages.add(i);
    }

    const sorted = [...pages].sort((a, b) => a - b);
    const items: PageItem[] = [];
    for (let i = 0; i < sorted.length; i++) {
        const page = sorted[i]!;
        if (i > 0 && page - sorted[i - 1]! > 1) {
            items.push("ellipsis");
        }
        items.push(page);
    }
    return items;
}

export function getPageCount(total: number, pageSize: number): number {
    if (total <= 0 || pageSize <= 0) return 0;
    return Math.ceil(total / pageSize);
}
