import { createContext, useContext } from "react";

export type ContentStatus = "draft" | "published" | "scheduled";
export type ContentSnapshot = {
    title: string;
    html: string;
    json: Record<string, any> | null;
};

export type NewLongFormContextState = {
    contentStatus: ContentStatus;
    tocOpen: boolean;
};

export type NewLongFormContextActions = {
    setContentStatus: (status: ContentStatus) => void;
    setContent: (title: string, html: string, json: Record<string, any> | null) => void;
    getContent: () => ContentSnapshot;
    setTocOpen: (open: boolean) => void;
    toggleToc: () => void;
}

/** @description 创建 NewLongForm 页面的状态上下文对象 */
export const StateContext = createContext<NewLongFormContextState | null>(null);

/** @description 创建 NewLongForm 页面的操作上下文对象 */
export const ActionsContext = createContext<NewLongFormContextActions | null>(null);

export function useNewLongFormState() {
    const cxt = useContext(StateContext);
    if (!cxt) {
        throw new Error("useNewLongFormState must be used within a StateContext.Provider");
    }
    return cxt;
}

export function useNewLongFormActions() {
    const cxt = useContext(ActionsContext);
    if (!cxt) {
        throw new Error("useNewLongFormActions must be used within a ActionsContext.Provider");
    }
    return cxt;
}
