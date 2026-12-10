"use client";
import {
    StateContext,
    ActionsContext,
    EditLongFormContextState,
    EditLongFormContextActions,
} from "@/components/page/admin/long-form/edit/context";
import {
    useState,
    useCallback,
    useMemo,
    useEffect,
} from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    updateLongFormSchema,
    type UpdateLongFormSchema,
} from "@/schema/content/long-form.schema";
import { useIsMobile } from "@/hooks/use-mobile";
import { useQuery } from "@tanstack/react-query";
import { LongFormQuery } from "@/query/long-form.query";
import { ContentStatus } from "@/type/globals.type";

interface Props {
    slug: string;
    children: React.ReactNode;
}

export default function Provider({
    slug,
    children
}: Props) {
    const form = useForm<UpdateLongFormSchema>({
        resolver: zodResolver(updateLongFormSchema),
        defaultValues: {
            title: "",
            excerpt: "",
            status: "DRAFT",
        },
    });
    const { data } = useQuery(LongFormQuery.editItem(slug));
    const isMobile = useIsMobile();
    const [tocOpen, setTocOpen] = useState(false);

    useEffect(() => {
        if (!data) return;
        form.reset({
            title: data.title,
            excerpt: data.excerpt,
            status: data.status as ContentStatus,
        });
    }, [data, form]);

    useEffect(() => {
        if (isMobile) setTocOpen(false);
        else setTocOpen(true); // 若希望桌面默认展开
    }, [isMobile]);

    const toggleToc = useCallback(() => {
        setTocOpen((open) => !open);
    }, []);
    const actions = useMemo<EditLongFormContextActions>(() => ({
        setTocOpen,
        toggleToc,
    }), [setTocOpen, toggleToc]);
    const state = useMemo<EditLongFormContextState>(
        () => ({
            tocOpen,
            contentId: data?.id ?? null,
            slug,
            status: data?.status as ContentStatus,
        }),
        [tocOpen, data?.id, slug, data?.status],
    );

    return (
        <FormProvider {...form}>
            <ActionsContext.Provider value={actions}>
                <StateContext.Provider value={state}>
                    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                        {children}
                    </div>
                </StateContext.Provider>
            </ActionsContext.Provider>
        </FormProvider>
    )
}