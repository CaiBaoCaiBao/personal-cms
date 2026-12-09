"use client";
import {
    StateContext,
    ActionsContext,
    NewLongFormContextState,
    NewLongFormContextActions,
} from "@/components/page/admin/long-form/new/context";
import {
    useState,
    useCallback,
    useMemo,
    useEffect,
} from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    createLongFormSchema,
    type CreateLongFormSchema,
} from "@/schema/content/long-form.schema";

const MOBILE_QUERY = "(max-width: 767px)";

export default function Provider({ children }: { children: React.ReactNode }) {
    const form = useForm<CreateLongFormSchema>({
        resolver: zodResolver(createLongFormSchema),
        defaultValues: {
            title: "",
            type: "LONGFORM",
            status: "DRAFT",
            htmlBody: "",
            jsonBody: { type: "doc", content: [] },
        },
    });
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

    const toggleToc = useCallback(() => {
        setTocOpen((open) => !open);
    }, []);
    const actions = useMemo<NewLongFormContextActions>(() => ({
        setTocOpen,
        toggleToc,
    }), [setTocOpen, toggleToc]);
    const state = useMemo<NewLongFormContextState>(
        () => ({ tocOpen }),
        [tocOpen],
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
