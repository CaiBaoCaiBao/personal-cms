import {
    createContext,
    useContext,
    type Dispatch
} from "react";
import { ContentStatus } from "@/type/globals.type";

export type ContextState = {
    status: ContentStatus;
    seoOpen: boolean;
    dirty: boolean;
}

export type ContextDispatch =
    | { type: "setStatus", status: ContentStatus }
    | { type: "setSeoOpen"; seoOpen: boolean }
    | { type: "setDirty"; dirty: boolean };

export type ContextActions = {
    handleDraft: () => void;
    handlePublish: () => void;
    isPending: boolean;
}

export const PageContextState = createContext<ContextState | null>(null);
export const PageContextDispatch = createContext<Dispatch<ContextDispatch> | null>(null);
export const PageContextActions = createContext<ContextActions | null>(null);

export function useContextState() {
    const ctx = useContext(PageContextState);
    if (!ctx) throw new Error("useContextState must be used within a ContextProvider");
    return ctx;
}

export function useContextDispatch() {
    const ctx = useContext(PageContextDispatch);
    if (!ctx) throw new Error("useContextDispatch must be used within a ContextProvider");
    return ctx;
}

export function useContextActions() {
    const ctx = useContext(PageContextActions);
    if (!ctx) throw new Error("useContextActions must be used within a ContextProvider");
    return ctx;
}