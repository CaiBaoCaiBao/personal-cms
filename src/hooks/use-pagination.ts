"use client";

import { useCallback, useState } from "react";
import type { PaginationQuery } from "@/type/globals.type";

type UsePaginationOptions = {
    initialPageIndex?: number;
    initialPageSize?: number;
};

export function usePagination(options: UsePaginationOptions = {}) {
    const {
        initialPageIndex = 0,
        initialPageSize = 10,
    } = options;

    const [page, setPage] = useState<PaginationQuery>({
        pageIndex: initialPageIndex,
        pageSize: initialPageSize,
    });

    const goToPage = useCallback((pageIndex: number) => {
        setPage((prev) => (
            prev.pageIndex === pageIndex ? prev : { ...prev, pageIndex }
        ));
    }, []);

    const setPageSize = useCallback((pageSize: number) => {
        setPage((prev) => (
            prev.pageSize === pageSize && prev.pageIndex === 0
                ? prev
                : { pageIndex: 0, pageSize }
        ));
    }, []);

    const resetPage = useCallback(() => {
        setPage((prev) => (
            prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 }
        ));
    }, []);

    return {
        page,
        goToPage,
        setPageSize,
        resetPage,
        setPage,
    };
}
