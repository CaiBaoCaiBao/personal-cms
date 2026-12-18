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
import { ContentStatus } from "@/type/globals.type";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PageSchema, pageSchema } from "@/lib/schema/conent/page.schema";

export default function Provider({
    children,
    className,
    ...props
}: React.ComponentProps<"div">) {
    const form = useForm<PageSchema>({
        resolver: zodResolver(pageSchema),
        defaultValues: {
            path: "",
            seoTitle: "",
            description: "",
            content: {
                title: "",
                type: "page",
                status: "draft",
            },
            body: {
                htmlBody: "",
                jsonBody: { type: "doc", content: [] },
            },
        },
    })
    const isMobile = useIsMobile();
    const [state, setState] = useState<ContextState>({
        tocOpen: false,
        publishOpen: false,
        status: "draft",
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

    const togglePublish = useCallback(() => {
        setState((prev) => ({
            ...prev,
            publishOpen: !prev.publishOpen,
        }))
    }, [])
    const setPublishOpen = useCallback((open: boolean) => {
        setState((prev) => ({
            ...prev,
            publishOpen: open,
        }))
    }, [])

    const setStatus = useCallback((status: ContentStatus) => {
        setState((prev) => ({
            ...prev,
            status,
        }))
    }, [])

    const actions = useMemo<ContextActions>(() => ({
        toggleToc,
        setTocOpen,
        togglePublish,
        setPublishOpen,
        setStatus,
    }), [
        toggleToc,
        setTocOpen,
        togglePublish,
        setPublishOpen,
        setStatus,
    ])

    return (
        <FormProvider {...form}>
            <ActionContext.Provider value={actions}>
                <StateContext.Provider value={state}>
                    <div className={className} {...props}>
                        {children}
                    </div>
                </StateContext.Provider>
            </ActionContext.Provider>
        </FormProvider>
    )

}