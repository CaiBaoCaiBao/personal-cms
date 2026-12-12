"use client";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { LongFormQuery } from "@/query/long-form.query";
import {
    Item,
    ItemGroup,
    ItemContent,
    ItemTitle,
    ItemActions,
    ItemDescription,
} from "@/components/ui/item";
import { LongFormArchiveActions } from "./actions";
import { cn, formatDate } from "@/lib";
import {
    useLongFormActions,
    useLongFormState,
} from "../context";
import { useCallback, useEffect, useMemo } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import type { QueryLongFormSchema } from "@/schema/content/long-form.schema";
import { DataPagination } from "@/components/data-pagination";
import { usePagination } from "@/hooks/use-pagination";
import { Skeleton } from "@/components/ui/skeleton";

export function LongFormArchive() {
    const {
        page,
        goToPage,
        setPageSize,
        resetPage,
    } = usePagination({ initialPageSize: 10 });
    const {
        batch,
        selectedItems,
        keyword,
        dateFrom,
        dateTo,
        sortOrder,
    } = useLongFormState();
    const { selectItem, unselectItem } = useLongFormActions();

    const query = useMemo<QueryLongFormSchema>(() => {
        const base: QueryLongFormSchema = {
            type: "LONGFORM",
            status: "ARCHIVED",
            field: "archivedAt",
            order: sortOrder,
            ...(keyword.trim() ? { title: keyword.trim() } : {}),
        };
        if (dateFrom && dateTo) {
            return {
                ...base,
                archivedFrom: dateFrom.toISOString(),
                archivedTo: dateTo.toISOString(),
            };
        }
        return base;
    }, [keyword, dateFrom, dateTo, sortOrder]);

    useEffect(() => {
        resetPage();
    }, [keyword, dateFrom, dateTo, sortOrder, resetPage]);

    const { data, isPending, isFetching } = useQuery({
        ...LongFormQuery.list(query, page),
        placeholderData: keepPreviousData,
    });

    const handleSelectItem = useCallback(
        (id: string) => {
            if (selectedItems.includes(id)) {
                unselectItem(id);
            } else {
                selectItem(id);
            }
        },
        [selectItem, unselectItem, selectedItems],
    );

    const list = data?.list ?? [];
    const total = data?.total ?? 0;
    const showSkeleton = isPending && !data;

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-auto px-3 py-4 sm:px-4">
                {showSkeleton ? (
                    <ItemGroup className="gap-2">
                        {Array.from({ length: page.pageSize }, (_, i) => (
                            <Item key={i} variant="outline" size="sm">
                                <ItemContent className="min-w-0 gap-2">
                                    <Skeleton className="h-4 w-2/3 max-w-80" />
                                    <Skeleton className="h-3 w-40" />
                                </ItemContent>
                                <ItemActions>
                                    <Skeleton className="size-7 rounded-md" />
                                </ItemActions>
                            </Item>
                        ))}
                    </ItemGroup>
                ) : list.length === 0 ? (
                    <div className="text-muted-foreground flex h-full min-h-48 flex-col items-center justify-center gap-1 text-center text-sm">
                        <p>No archived long forms found.</p>
                        <p className="text-xs">Try adjusting search or date filters.</p>
                    </div>
                ) : (
                    <ItemGroup
                        className={cn(
                            "gap-2 transition-opacity",
                            isFetching && "opacity-60",
                        )}
                    >
                        {list.map((item, itemIndex) => {
                            const index = (
                                page.pageIndex * page.pageSize + itemIndex + 1
                            )
                                .toString()
                                .padStart(2, "0");
                            const selected = selectedItems.includes(item.id);

                            return (
                                <Item
                                    key={item.id}
                                    variant="outline"
                                    size="sm"
                                    className={cn(
                                        "flex-nowrap",
                                        batch && "cursor-pointer",
                                        selected && "border-primary/40 bg-muted/40",
                                    )}
                                    onClick={
                                        batch
                                            ? () => handleSelectItem(item.id)
                                            : undefined
                                    }
                                >
                                    <ItemContent className="min-w-0 gap-1">
                                        <ItemTitle className="w-full min-w-0">
                                            <span className="text-muted-foreground shrink-0 tabular-nums">
                                                {index}.
                                            </span>
                                            <span className="min-w-0 truncate md:text-lg">
                                                {item.title}
                                            </span>
                                        </ItemTitle>
                                        <ItemDescription className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                                            {item.archivedAt && (
                                                <span className="tabular-nums">
                                                    <span className="sm:hidden">Arc </span>
                                                    <span className="hidden sm:inline">Archived </span>
                                                    {formatDate(
                                                        new Date(item.archivedAt),
                                                        "YYYY-MM-DD HH:mm",
                                                    )}
                                                </span>
                                            )}
                                            {item.archivedAt && item.publishedAt && (
                                                <span className="text-border" aria-hidden>
                                                    ·
                                                </span>
                                            )}
                                            {item.publishedAt && (
                                                <span className="tabular-nums">
                                                    <span className="sm:hidden">Pub </span>
                                                    <span className="hidden sm:inline">Published </span>
                                                    {formatDate(
                                                        new Date(item.publishedAt),
                                                        "YYYY-MM-DD HH:mm",
                                                    )}
                                                </span>
                                            )}
                                        </ItemDescription>
                                    </ItemContent>
                                    <ItemActions
                                        className="shrink-0"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        {batch ? (
                                            <Checkbox
                                                checked={selected}
                                                onCheckedChange={() =>
                                                    handleSelectItem(item.id)
                                                }
                                                aria-label={`Select ${item.title}`}
                                            />
                                        ) : (
                                            <LongFormArchiveActions item={item} />
                                        )}
                                    </ItemActions>
                                </Item>
                            );
                        })}
                    </ItemGroup>
                )}
            </div>

            <div className="bg-background shrink-0 border-t px-3 py-3 sm:px-4">
                <DataPagination
                    pageIndex={page.pageIndex}
                    pageSize={page.pageSize}
                    total={total}
                    onPageChange={goToPage}
                    onPageSizeChange={setPageSize}
                />
            </div>
        </div>
    );
}
