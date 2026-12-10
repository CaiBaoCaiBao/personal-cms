import { ContentStatus } from "@/type/globals.type";
import { createContext, useContext } from "react";

export type EditLongFormContextState = {
    tocOpen: boolean;
    contentId: string | null;
    slug: string;
    status: ContentStatus | null;
};
export type EditLongFormContextActions = {
    setTocOpen: (open: boolean) => void;
    toggleToc: () => void;
}

/** @description 创建 NewLongForm 页面的状态上下文对象 */
export const StateContext = createContext<EditLongFormContextState | null>(null);

/** @description 创建 NewLongForm 页面的操作上下文对象 */
export const ActionsContext = createContext<EditLongFormContextActions | null>(null);

export function useEditLongFormState() {
    const cxt = useContext(StateContext);
    if (!cxt) {
        throw new Error("useNewLongFormState must be used within a StateContext.Provider");
    }
    return cxt;
}

export function useEditLongFormActions() {
    const cxt = useContext(ActionsContext);
    if (!cxt) {
        throw new Error("useNewLongFormActions must be used within a ActionsContext.Provider");
    }
    return cxt;
}