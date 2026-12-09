"use client";

import { Editor } from "@/components/editor";
import { useCallback, useState } from "react";
import { useFormContext, Controller } from "react-hook-form";
import type { JSONContent } from "@tiptap/react";
import { useNewLongFormActions, useNewLongFormState } from "./context";
import { EditorMenuBar } from "@/components/editor/menu";
import { Textarea } from "@/components/ui/textarea";
import { FindAndReplaceControls } from "@/components/editor/ui/find-and-replace";
import { ToC } from "@/components/toc";
import { TocItem } from "@/components/editor/type";
import { LinkPanel } from "@/components/editor/ui/link";
import { ColorPanel } from "@/components/editor/ui/text-color";
import { cn } from "@/lib";
import type { CreateLongFormSchema } from "@/schema/content/long-form.schema";
import { Field, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field";

export function NewLongForm() {
    const { tocOpen } = useNewLongFormState();
    const { setTocOpen } = useNewLongFormActions();
    const { setValue, control } = useFormContext<CreateLongFormSchema>();
    const onUpdate = useCallback((html: string, json: JSONContent) => {
        setValue("htmlBody", html, { shouldDirty: true, shouldValidate: true });
        setValue("jsonBody", json, { shouldDirty: true, shouldValidate: true });
    }, [setValue]);
    const [findVisible, setFindVisible] = useState(false);
    const [findRequest, setFindRequest] = useState(0);
    const [toc, setToc] = useState<TocItem[]>([]);

    return (
        <div className="flex min-h-0 flex-1 overflow-hidden">
            <ToC toc={toc} open={tocOpen} onOpenChange={setTocOpen} />

            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
                <article className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col px-6 pb-8 pt-10 sm:px-10 md:px-12 lg:pl-28 lg:pr-16">
                    <Controller
                        name="title"
                        control={control}
                        render={({ field, fieldState }) => (
                            <Field>
                                <FieldLabel
                                    htmlFor="long-form-title"
                                    className="sr-only"
                                    aria-label="long-form-title"
                                >
                                    Title
                                </FieldLabel>
                                <Textarea
                                    {...field}
                                    id="long-form-title"
                                    aria-label="Title"
                                    placeholder="Untitled"
                                    rows={1}
                                    className={cn(
                                        "field-sizing-content min-h-[2.75rem] w-full resize-none rounded-none border-0 bg-transparent px-0 py-1 shadow-none",
                                        "font-heading text-3xl font-semibold leading-[1.2] tracking-tight md:text-4xl",
                                        "placeholder:text-muted-foreground/30",
                                        "focus-visible:border-transparent focus-visible:outline-none focus-visible:ring-0",
                                        "dark:bg-transparent",
                                    )}
                                    autoComplete="off"
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    <Editor.Root
                        className="min-h-0 flex-1"
                        contentClassName="min-h-0 flex-1 pb-4"
                        onOpenFind={() => {
                            setFindVisible(true);
                            setFindRequest((n) => n + 1);
                        }}
                        setToc={setToc}
                        onUpdate={onUpdate}
                    >
                        <FindAndReplaceControls
                            visible={findVisible}
                            focusRequest={findRequest}
                            onVisibleChange={setFindVisible}
                        />
                        <EditorMenuBar.FloatingMenus />
                        <EditorMenuBar.BubbleMenus />
                        <LinkPanel />
                        <ColorPanel />
                        <Editor.Body className="flex flex-col" />
                    </Editor.Root>
                </article>
            </div>
        </div>
    );
}
