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
    useRef,
    useEffect,
} from "react";

const MOBILE_QUERY = "(max-width: 767px)";

export default function Provider({ children }: { children: React.ReactNode }) {
    const contentRef = useRef<ContentSnapshot>({
        html: "",
        json: null,
    });
    const [contentStatus, setContentStatus] = useState<ContentStatus>("draft");
    const [tocOpen, setTocOpen] = useState(false);

    useEffect(() => {
        const mobile = window.matchMedia(MOBILE_QUERY);
        setTocOpen(!mobile.matches);

        const onChange = () => {
            if (mobile.matches) setTocOpen(false);
        };
        mobile.addEventListener("change", onChange);
        return () => mobile.removeEventListener("change", onChange);
    }, []);
    
    const setContent = useCallback((html: string, json: Record<string, any> | null) => {
        contentRef.current = { html, json };
    }, []);
    const getContent = useCallback(() => {
        return contentRef.current;
    }, []);
    const toggleToc = useCallback(() => {
        setTocOpen((open) => !open);
    }, []);
    const actions = useMemo<NewLongFormContextActions>(() => ({
        setContentStatus,
        setContent,
        getContent,
        setTocOpen,
        toggleToc,
    }), [setContentStatus, setContent, getContent, toggleToc]);
    const state = useMemo<NewLongFormContextState>(
        () => ({ contentStatus, tocOpen }),
        [contentStatus, tocOpen],
    );

    return (
        <ActionsContext.Provider value={actions}>
            <StateContext.Provider value={state}>
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-2 pb-4 sm:px-4">
                    {children}
                </div>
            </StateContext.Provider>
        </ActionsContext.Provider>
    )
}
