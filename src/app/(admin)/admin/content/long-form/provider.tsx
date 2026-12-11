"use client";

import {
    StateContext,
    ActionsContext,
    LongFormContextState,
    LongFormContextActions
} from "@/components/page/admin/long-form/context";
import {
    useState,
    useCallback,
    useMemo,
} from "react";
import { endOfDay, startOfDay } from "date-fns";
import { type DateRange } from "react-day-picker";
import { useDebounce } from "@/hooks/use-debounce";
import { useThrottle } from "@/hooks/use-throttle";


export default function Provider({ children }: { children: React.ReactNode }) {
    const [state, setState] = useState<LongFormContextState>({
        search: "",
        keyword: "",
        dateRange: undefined,
        publishedFrom: undefined,
        publishedTo: undefined,
        batch: false,
        selectedItems: [],
        sortOrder: "desc",
    });

    const toggleBatch = useCallback(() => {
        setState((prev) => ({ ...prev, batch: !prev.batch }));
    }, []);

    const selectItem = useCallback((id: string) => {
        setState((prev) => ({
            ...prev,
            selectedItems: [...prev.selectedItems, id],
        }));
    }, []);

    const unselectItem = useCallback((id: string) => {
        setState((prev) => ({
            ...prev,
            selectedItems: prev.selectedItems.filter((item) => item !== id),
        }));
    }, []);

    const clearSelectedItems = useCallback(() => {
        setState((prev) => ({ ...prev, selectedItems: [] }));
    }, []);

    const commitSortOrder = useCallback(() => {
        setState((prev) => ({
            ...prev,
            sortOrder: prev.sortOrder === "asc" ? "desc" : "asc",
        }));
    }, []);

    // 排序按钮节流：首次点击立即生效，周期内忽略连点
    const { throttledFn: toggleSortOrder } = useThrottle(commitSortOrder, 300, {
        leading: true,
    });

    const commitKeyword = useCallback((keyword: string) => {
        setState((prev) => ({ ...prev, keyword }));
    }, []);

    const { debouncedFn: debouncedCommitKeyword } = useDebounce(commitKeyword, 300);

    // 输入框即时更新 search；防抖后再写入 keyword 触发查询
    const setKeyword = useCallback((value: string) => {
        setState((prev) => ({ ...prev, search: value }));
        debouncedCommitKeyword(value);
    }, [debouncedCommitKeyword]);

    const commitPublishedRange = useCallback(
        (payload: {
            publishedFrom: Date | undefined;
            publishedTo: Date | undefined;
        }) => {
            setState((prev) => ({ ...prev, ...payload }));
        },
        [],
    );

    const {
        debouncedFn: debouncedCommitPublishedRange,
        cancel: cancelPublishedRange,
    } = useDebounce(commitPublishedRange, 300);

    const handleSelectDateRange = useCallback((range: DateRange | undefined) => {
        const from = range?.from;
        const to = range?.to;

        // 清空或未选完：日历即时更新，并取消待执行的日期查询提交
        if (!from || !to) {
            cancelPublishedRange();
            setState((prev) => ({
                ...prev,
                dateRange: range,
                publishedFrom: undefined,
                publishedTo: undefined,
            }));
            return;
        }

        // 日历即时展示；publishedFrom/To 防抖后再写入，避免频繁请求
        setState((prev) => ({ ...prev, dateRange: range }));
        debouncedCommitPublishedRange({
            publishedFrom: startOfDay(from),
            publishedTo: endOfDay(to),
        });
    }, [debouncedCommitPublishedRange, cancelPublishedRange]);

    const actions = useMemo<LongFormContextActions>(
        () => ({
            toggleBatch,
            selectItem,
            unselectItem,
            clearSelectedItems,
            setKeyword,
            handleSelectDateRange,
            toggleSortOrder,
        }),
        [
            toggleBatch,
            selectItem,
            unselectItem,
            clearSelectedItems,
            setKeyword,
            handleSelectDateRange,
            toggleSortOrder,
        ],
    );

    return (
        <ActionsContext.Provider value={actions}>
            <StateContext.Provider value={state}>
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                    {children}
                </div>
            </StateContext.Provider>
        </ActionsContext.Provider>
    );
}
