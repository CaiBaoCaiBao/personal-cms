import { createContext, useContext } from "react";
import type { ContentStatus } from "@/type/globals.type";

export type ContextState = {
    tocOpen: boolean;
    publishOpen: boolean;
    status: ContentStatus;
    isPending: boolean;
};

export type ContextActions = {
    toggleToc: () => void;
    setTocOpen: (open: boolean) => void;
    togglePublish: () => void;
    setPublishOpen: (open: boolean) => void;
    setStatus: (status: ContentStatus) => void;
    submitPage: (status: ContentStatus) => void;
};

export const StateContext = createContext<ContextState | null>(null);
export const ActionContext = createContext<ContextActions | null>(null);

export function usePageState() {
    const cxt = useContext(StateContext);
    if (!cxt) throw new Error("Context state must be used within a Provider");
    return cxt;
}

export function usePageAction() {
    const cxt = useContext(ActionContext);
    if (!cxt) throw new Error("Context action must be used within a Provider");
    return cxt;
}
