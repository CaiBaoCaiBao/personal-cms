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
    type ContextState,
    type ContextDispatch,
} from "./context";
import {
    PageInputSchema,
    pageSchema
} from "@/schema/content/page.schema";
import { cn } from "@/lib/utils";

const initialState: ContextState = {
    status: "draft",
    seoOpen: false,
    dirty: false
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
    const form = useForm<PageInputSchema>({
        resolver: zodResolver(pageSchema),
        defaultValues: {
            title: "",
            status: "draft",
            seoTitle: "",
            path: "",
            description: "",
            htmlBody: "",
            jsonBody: { type: "doc", content: [] },
            type: "page",
        }
    })
    return (
        <FormProvider {...form}>
            <PageContextDispatch.Provider value={dispatch}>
                <PageContextState.Provider value={sstate}>
                    <div className={cn(className)}>
                        {children}
                    </div>
                </PageContextState.Provider>
            </PageContextDispatch.Provider>
        </FormProvider>
    )
}