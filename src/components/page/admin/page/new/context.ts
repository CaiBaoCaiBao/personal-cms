import {
    createContext,
    useContext,
} from "react";

export type ContextState = {
    tocOpen: boolean;
}

export type ContextActions = {
    toggleToc: () => void;
    setTocOpen: (open: boolean) => void;
}

export const StateContext = createContext<ContextState | null>(null);
export const ActionContext = createContext<ContextActions | null>(null);

export function usePageState() {
    const cxt = useContext(StateContext);
    if (!cxt) throw new Error("Context state  must be used within a Provider")
    return cxt;
}

export function usePageAction() {
    const cxt = useContext(ActionContext);
    if (!cxt) throw new Error("Context action  must be used within a Provider")
    return cxt;
}