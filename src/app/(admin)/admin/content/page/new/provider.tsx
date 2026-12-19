"use client";

import {
    StateContext,
    ActionContext,
    type ContextState,
    type ContextActions,
} from "@/components/page/admin/page/new/context";
import { buildPagePayload } from "@/components/page/admin/page/new/build-payload";
import {
    useState,
    useMemo,
    useCallback,
    useEffect,
} from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { ContentStatus } from "@/type/globals.type";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { PageSchema, pageSchema } from "@/lib/schema/conent/page.schema";
import { PageMutation } from "@/lib/mutation/page.mutation";
import { useRouter } from "next/navigation";

export default function Provider({
    children,
    className,
    ...props
}: React.ComponentProps<"div">) {
    const router = useRouter();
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
    });
    const isMobile = useIsMobile();
    const [uiState, setUiState] = useState({
        tocOpen: false,
        publishOpen: false,
        status: "draft" as ContentStatus,
    });
    const { mutate: createPage, isPending } = useMutation(PageMutation.new());

    useEffect(() => {
        if (isMobile) {
            setUiState((prev) => ({ ...prev, tocOpen: false }));
        }
    }, [isMobile]);

    const toggleToc = useCallback(() => {
        setUiState((prev) => ({
            ...prev,
            tocOpen: !prev.tocOpen,
        }));
    }, []);

    const setTocOpen = useCallback((open: boolean) => {
        setUiState((prev) => ({
            ...prev,
            tocOpen: open,
        }));
    }, []);

    const togglePublish = useCallback(() => {
        setUiState((prev) => ({
            ...prev,
            publishOpen: !prev.publishOpen,
        }));
    }, []);

    const setPublishOpen = useCallback((open: boolean) => {
        setUiState((prev) => ({
            ...prev,
            publishOpen: open,
        }));
    }, []);

    const setStatus = useCallback((status: ContentStatus) => {
        setUiState((prev) => ({
            ...prev,
            status,
        }));
    }, []);

    const { clearErrors, setValue, handleSubmit, reset } = form;

    const submitPage = useCallback(
        (status: ContentStatus) => {
            clearErrors();
            setStatus(status);
            setValue("content.status", status, { shouldDirty: true });

            void handleSubmit((data) => {
                const payload = buildPagePayload(data, status);
                createPage(payload, {
                    onSuccess: (id) => {
                        if (status === "published" || status === "archived") {
                            setPublishOpen(false);
                            setStatus("draft");
                            setValue("content.status", "draft", {
                                shouldDirty: true,
                            });
                        }
                        if (!id) return;
                        reset();
                        router.replace(`/admin/content/page/${id}/edit`);
                    },
                });
            })();
        },
        [
            clearErrors,
            createPage,
            handleSubmit,
            reset,
            router,
            setPublishOpen,
            setStatus,
            setValue,
        ],
    );

    const state = useMemo<ContextState>(
        () => ({ ...uiState, isPending }),
        [uiState, isPending],
    );

    const actions = useMemo<ContextActions>(
        () => ({
            toggleToc,
            setTocOpen,
            togglePublish,
            setPublishOpen,
            setStatus,
            submitPage,
        }),
        [
            toggleToc,
            setTocOpen,
            togglePublish,
            setPublishOpen,
            setStatus,
            submitPage,
        ],
    );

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
    );
}
