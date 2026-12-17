"use client";

import {
    StateContext,
    ActionContext,
    type ContextState,
    type ContextActions
} from "@/components/page/admin/page/new/context";
import {
    useState,
    useMemo,
    useCallback,
    useEffect
} from "react";
import { useIsMobile } from "@/hooks/use-mobile";

export default function Provider({ children, className, ...props }: React.ComponentProps<"div">) {
    const isMobile = useIsMobile();
    const [state, setState] = useState<ContextState>({
        tocOpen: false,
    })

    useEffect(() => {
        if (isMobile) {
            setState((prev) => ({ ...prev, tocOpen: false }));
        }
    }, [isMobile]);

    const toggleToc = useCallback(() => {
        setState((prev) => ({
            ...prev,
            tocOpen: !prev.tocOpen,
        }))
    }, [])

    const setTocOpen = useCallback((open: boolean) => {
        setState((prev) => ({
            ...prev,
            tocOpen: open,
        }))
    }, [])

    const actions = useMemo<ContextActions>(() => ({
        toggleToc,
        setTocOpen
    }), [
        toggleToc,
        setTocOpen
    ])

    return (
        <ActionContext.Provider value={actions}>
            <StateContext.Provider value={state}>
                <div className={className} {...props}>
                    {children}
                </div>
            </StateContext.Provider>
        </ActionContext.Provider>
    )

}