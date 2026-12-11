import { createContext, useContext } from "react";
import { type DateRange } from "react-day-picker";

export type LongFormContextState = {
    batch: boolean;
    selectedItems: string[];
    keyword: string;
    search: string;
    dateRange: DateRange | undefined;
    publishedFrom: Date | undefined;
    publishedTo: Date | undefined;
    sortOrder: "asc" | "desc";
};

export type LongFormContextActions = {
    toggleBatch: () => void;
    selectItem: (id: string) => void;
    unselectItem: (id: string) => void;
    clearSelectedItems: () => void;
    setKeyword: (keyword: string) => void;
    handleSelectDateRange: (range: DateRange | undefined) => void;
    toggleSortOrder: () => void;
}

/** @description 创建 LongForm 页面的状态上下文对象 */
export const StateContext = createContext<LongFormContextState | null>(null);

/** @description 创建 LongForm 页面的操作上下文对象 */
export const ActionsContext = createContext<LongFormContextActions | null>(null);

export function useLongFormState() {
    const cxt = useContext(StateContext);
    if (!cxt) {
        throw new Error("useLongFormState must be used within a StateContext.Provider");
    }
    return cxt;
}

export function useLongFormActions() {
    const cxt = useContext(ActionsContext);
    if (!cxt) {
        throw new Error("useLongFormActions must be used within a ActionsContext.Provider");
    }
    return cxt;
}