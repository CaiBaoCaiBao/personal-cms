"use client";

import {
    StateContext,
    ActionContext,
    type ContextState,
    type ContextActions,
} from "@/components/page/admin/page/edit/context";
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

type ProviderProps = React.ComponentProps<"div"> & {
    pageId: string;
    initialData: PageSchema;
};

export default function Provider({
    children,
    className,
    pageId,
    initialData,
    ...props
}: ProviderProps) {
    const router = useRouter();
    const form = useForm<PageSchema>({
        resolver: zodResolver(pageSchema),
        defaultValues: initialData,
    });
    const isMobile = useIsMobile();
    const [uiState, setUiState] = useState({
        tocOpen: false,
        publishOpen: false,
        status: initialData.content.status as ContentStatus,
        savedStatus: initialData.content.status as ContentStatus,
    });
    const { mutate: updatePage, isPending: isUpdating } = useMutation(
        PageMutation.update(),
    );
    const { mutate: archiveMutate, isPending: isArchiving } = useMutation(
        PageMutation.archive(),
    );
    const isPending = isUpdating || isArchiving;

    useEffect(() => {
        if (isMobile) {
            setUiState((prev) => ({ ...prev, tocOpen: false }));
        }
    }, [isMobile]);

    useEffect(() => {
        if (initialData.content.status === "archived") {
            router.replace(`/admin/content/archive/page/${pageId}`);
        }
    }, [initialData.content.status, pageId, router]);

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
            if (status === "archived") return;

            clearErrors();
            setStatus(status);
            setValue("content.status", status, { shouldDirty: true });

            void handleSubmit((data) => {
                const payload = buildPagePayload(data, status);
                updatePage(
                    { id: pageId, page: payload },
                    {
                        onSuccess: () => {
                            setPublishOpen(false);
                            setUiState((prev) => ({
                                ...prev,
                                status,
                                savedStatus: status,
                            }));
                            reset(payload);
                        },
                    },
                );
            })();
        },
        [
            clearErrors,
            handleSubmit,
            pageId,
            reset,
            setPublishOpen,
            setStatus,
            setValue,
            updatePage,
        ],
    );

    const archivePage = useCallback(() => {
        if (uiState.savedStatus !== "published") return;

        clearErrors();
        setStatus("archived");
        archiveMutate(pageId, {
            onSuccess: (id) => {
                if (!id) return;
                router.replace(`/admin/content/archive/page/${id}`);
            },
            onError: () => {
                setStatus(uiState.savedStatus);
            },
        });
    }, [
        archiveMutate,
        clearErrors,
        pageId,
        router,
        setStatus,
        uiState.savedStatus,
    ]);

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
            archivePage,
        }),
        [
            toggleToc,
            setTocOpen,
            togglePublish,
            setPublishOpen,
            setStatus,
            submitPage,
            archivePage,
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
