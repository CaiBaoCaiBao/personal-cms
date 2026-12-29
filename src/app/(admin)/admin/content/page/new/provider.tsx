"use client";
import {
    useCallback,
    useMemo,
    useReducer
} from "react";
import {
    FormProvider,
    useForm,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    PageContextState,
    PageContextDispatch,
    PageContextActions,
    type ContextState,
    type ContextDispatch,
    type ContextActions,
} from "./context";
import {
    PageInputSchema,
    pageSchema
} from "@/schema/content/page.schema";
import { cn } from "@/lib/utils";
import { LANG } from "@/constant/globals.constant";
import { PageMutation } from "@/lib/mutation/page.mutation";
import { useMutation } from "@tanstack/react-query";

const initialState: ContextState = {
    status: "draft",
    seoOpen: false,
    dirty: false,
}

function reducer(state: ContextState, dispatch: ContextDispatch): ContextState {
    switch (dispatch.type) {
        case "setStatus": return { ...state, status: dispatch.status };
        case "setSeoOpen": return { ...state, seoOpen: dispatch.seoOpen };
        case "setDirty": return { ...state, dirty: dispatch.dirty };
        default: return state;
    }
}

export default function Provider({
    className,
    children,
    ...props
}: React.ComponentProps<"div">) {
    const [sstate, dispatch] = useReducer(reducer, initialState);
    const mutation = useMutation(PageMutation.new());
    const form = useForm<PageInputSchema>({
        resolver: zodResolver(pageSchema),
        defaultValues: {
            title: "",
            status: "draft",
            locale: LANG[0],
            seoTitle: "",
            path: "",
            description: "",
            htmlBody: "",
            jsonBody: { type: "doc", content: [] },
            type: "page",
        }
    })

    const submit = useCallback((status: "draft" | "published") => {
        form.setValue("status", status);
        dispatch({ type: "setStatus", status });
        void form.handleSubmit(async (data) => {
            mutation.mutate(data);
            dispatch({ type: "setDirty", dirty: false });
            dispatch({ type: "setSeoOpen", seoOpen: false });
            form.reset();
        }, (formError) => {
            const hasPageError = Boolean(formError.title || formError.htmlBody);
            if (hasPageError) {
                dispatch({ type: "setSeoOpen", seoOpen: false });
            }
        })();
    }, [form, dispatch, mutation]);

    const actions: ContextActions = useMemo(() => ({
        handleDraft: () => submit("draft"),
        handlePublish: () => submit("published"),
        isPending: mutation.isPending,
    }), [submit, mutation.isPending]);


    return (
        <FormProvider {...form}>
            <PageContextDispatch.Provider value={dispatch}>
                <PageContextState.Provider value={sstate}>
                    <PageContextActions.Provider value={actions}>
                        <div className={cn(className)} {...props}>
                            {children}
                        </div>
                    </PageContextActions.Provider>
                </PageContextState.Provider>
            </PageContextDispatch.Provider>
        </FormProvider>
    )
}