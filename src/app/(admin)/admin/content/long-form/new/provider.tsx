"use client";
import {
    StateContext,
    ActionsContext,
    NewLongFormContextState,
    NewLongFormContextActions,
    ContentSnapshot,
    ContentStatus,
} from "@/components/page/admin/long-form/new/context";
import {
    useState,
    useCallback,
    useMemo,
    useRef
} from "react";

export default function Provider({ children }: { children: React.ReactNode }) {
    const contentRef = useRef<ContentSnapshot>({
        html: "",
        json: null,
    });
    const [contentStatus, setContentStatus] = useState<ContentStatus>("draft");
    const setContent = useCallback((html: string, json: Record<string, any> | null) => {
        contentRef.current = { html, json };
    }, []);
    const getContent = useCallback(() => {
        return contentRef.current;
    }, []);
    const actions = useMemo<NewLongFormContextActions>(() => ({
        setContentStatus,
        setContent,
        getContent,
    }), [setContentStatus, setContent, getContent]);
    const state = useMemo<NewLongFormContextState>(
        () => ({ contentStatus }),
        [contentStatus],
    );

    return (
        <ActionsContext.Provider value={actions}>
            <StateContext.Provider value={state}>
                <div className="flex min-h-full flex-1 flex-col py-4 px-2 sm:px-4">
                    {children}
                </div>
            </StateContext.Provider>
        </ActionsContext.Provider>
    )
}
