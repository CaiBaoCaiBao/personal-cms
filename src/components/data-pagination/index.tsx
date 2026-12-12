"use client";

import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { buildPageItems,
    DEFAULT_PAGE_SIZE_OPTIONS,
    getPageCount,
    cn
} from "@/lib";

type DataPaginationProps = {
    pageIndex: number;
    pageSize: number;
    total: number;
    onPageChange: (pageIndex: number) => void;
    onPageSizeChange: (pageSize: number) => void;
    pageSizeOptions?: readonly number[];
    className?: string;
};

export function DataPagination({
    pageIndex,
    pageSize,
    total,
    onPageChange,
    onPageSizeChange,
    pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
    className,
}: DataPaginationProps) {
    if (total <= 0) return null;

    const pageCount = getPageCount(total, pageSize);
    const pageItems = buildPageItems(pageIndex, pageCount);
    const canPrev = pageIndex > 0;
    const canNext = pageIndex < pageCount - 1;
    const sizeItems = pageSizeOptions.map((size) => ({
        label: `${size} / page`,
        value: String(size),
    }));

    return (
        <div
            className={cn(
                "flex flex-col items-center justify-between gap-3 sm:flex-row",
                className,
            )}
        >
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
                <span className="hidden sm:inline">Rows per page</span>
                <Select
                    items={sizeItems}
                    value={String(pageSize)}
                    onValueChange={(value) => {
                        if (!value) return;
                        onPageSizeChange(Number(value));
                    }}
                >
                    <SelectTrigger size="sm" aria-label="Rows per page">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="start">
                        {sizeItems.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                                {item.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {pageCount > 1 ? (
                <Pagination className="mx-0 w-auto justify-end">
                    <PaginationContent>
                        <PaginationItem>
                            <PaginationPrevious
                                href="#"
                                aria-disabled={!canPrev}
                                className={
                                    !canPrev
                                        ? "pointer-events-none opacity-50"
                                        : undefined
                                }
                                onClick={(e) => {
                                    e.preventDefault();
                                    if (canPrev) onPageChange(pageIndex - 1);
                                }}
                            />
                        </PaginationItem>
                        {pageItems.map((item, i) => (
                            item === "ellipsis" ? (
                                <PaginationItem key={`ellipsis-${i}`}>
                                    <PaginationEllipsis />
                                </PaginationItem>
                            ) : (
                                <PaginationItem key={item}>
                                    <PaginationLink
                                        href="#"
                                        isActive={item === pageIndex}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            onPageChange(item);
                                        }}
                                    >
                                        {item + 1}
                                    </PaginationLink>
                                </PaginationItem>
                            )
                        ))}
                        <PaginationItem>
                            <PaginationNext
                                href="#"
                                aria-disabled={!canNext}
                                className={
                                    !canNext
                                        ? "pointer-events-none opacity-50"
                                        : undefined
                                }
                                onClick={(e) => {
                                    e.preventDefault();
                                    if (canNext) onPageChange(pageIndex + 1);
                                }}
                            />
                        </PaginationItem>
                    </PaginationContent>
                </Pagination>
            ) : (
                <div className="text-muted-foreground text-sm">
                    {total} total
                </div>
            )}
        </div>
    );
}

export { buildPageItems, DEFAULT_PAGE_SIZE_OPTIONS, getPageCount } from "@/lib/pagination";
