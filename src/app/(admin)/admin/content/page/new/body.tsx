"use client";
import { Textarea } from "@/components/ui/textarea";
import {
    cn,
    normalizePath
} from "@/lib/utils";
import { Link } from "lucide-react";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput
} from "@/components/ui/input-group";
import {
    useFormContext,
    Controller
} from "react-hook-form";
import { PageInputSchema } from "@/schema/content/page.schema";
import {
    Field,
    FieldLabel,
    FieldError
} from "@/components/ui/field";
import {
    useContextDispatch,
    useContextState
} from "./context";
import { SeoPanel } from "./seo-panel";
import Editor from "@/components/editor";

export function PageBody() {
    const { control, setValue } = useFormContext<PageInputSchema>();
    const state = useContextState();
    const dispatch = useContextDispatch();
    return (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-2">
            <Controller
                name="title"
                control={control}
                render={({ field, fieldState }) => {
                    return (
                        <Field className="shrink-0">
                            <FieldLabel className="sr-only">Title</FieldLabel>
                            <Textarea
                                placeholder="Untitled"
                                rows={1}
                                className={cn(
                                    "resize-none border-none min-h-0 px-2 py-2 sm:px-3 sm:py-2.5",
                                    "focus-visible:ring-0 focus-visible:ring-offset-0",
                                    "text-3xl font-semibold tracking-tight md:text-4xl",
                                    "placeholder:text-muted-foreground/30"
                                )}
                                {...field}
                            />
                            {fieldState.error?.message && (
                                <FieldError errors={[
                                    { message: fieldState.error.message }
                                ]} />
                            )}
                        </Field>
                    )
                }}
            />
            <Controller
                name="path"
                control={control}
                render={({ field, fieldState }) => {
                    return (
                        <Field className="shrink-0">
                            <FieldLabel className="sr-only">Page Path</FieldLabel>
                            <InputGroup
                                className={cn(
                                    "mt-1.5 h-9 rounded-lg border-none bg-foreground/4 shadow-none",
                                    "transition-colors hover:bg-foreground/6",
                                    "focus-within:border-transparent focus-within:bg-foreground/7",
                                    "focus-within:ring-2! focus-within:ring-foreground/10!",
                                    "dark:bg-foreground/6 dark:hover:bg-foreground/9",
                                    "dark:focus-within:bg-foreground/1 dark:focus-within:ring-foreground/15!",
                                )}
                            >
                                <InputGroupAddon
                                    align="inline-start"
                                    className="pl-2.5 text-muted-foreground sm:pl-3"
                                >
                                    <Link className="size-3.5" />
                                </InputGroupAddon>
                                <InputGroupInput
                                    {...field}
                                    placeholder="/about"
                                    aria-label="Page path"
                                    className={cn(
                                        "h-9 px-1.5 text-sm text-foreground/80",
                                        "placeholder:text-muted-foreground/55",
                                        "md:text-sm",
                                    )}
                                    spellCheck={false}
                                    onChange={(e) => {
                                        field.onChange(normalizePath(e.target.value));
                                        dispatch({ type: "setDirty", dirty: true });
                                    }}
                                />
                            </InputGroup>
                            {fieldState.error?.message && (
                                <FieldError errors={[
                                    { message: fieldState.error.message }
                                ]} />
                            )}
                        </Field>
                    )
                }}
            />
            <Controller
                name="htmlBody"
                control={control}
                render={({ field, fieldState }) => {
                    return (
                        <Field
                            className="mt-4 mb-8 flex min-h-0 flex-1 flex-col"
                            data-invalid={fieldState.invalid || undefined}
                        >
                            <FieldLabel className="sr-only">Body</FieldLabel>
                            <Editor.Root
                                className="flex min-h-0 flex-1 flex-col"
                                onUpdate={(html, json) => {
                                    field.onChange(html);
                                    setValue("jsonBody", json, {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    });
                                    dispatch({ type: "setDirty", dirty: true });
                                }}
                            >
                                <Editor.Body
                                    id="page-html-body"
                                    aria-invalid={fieldState.invalid || undefined}
                                />
                            </Editor.Root>
                            {fieldState.error?.message && (
                                <FieldError errors={[
                                    { message: fieldState.error.message }
                                ]} />
                            )}
                        </Field>
                    )
                }}
            />
            <SeoPanel
                open={state.seoOpen}
                onOpenChange={() => dispatch({ type: "setSeoOpen", seoOpen: false })}
            />
        </div>
    )
}