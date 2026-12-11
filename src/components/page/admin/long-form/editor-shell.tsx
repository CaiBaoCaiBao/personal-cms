"use client";

import { Editor } from "@/components/editor";
import { useCallback, useState } from "react";
import { useFormContext, Controller } from "react-hook-form";
import type { Content, JSONContent } from "@tiptap/react";
import { EditorMenuBar } from "@/components/editor/menu";
import { Textarea } from "@/components/ui/textarea";
import { FindAndReplaceControls } from "@/components/editor/ui/find-and-replace";
import { ToC } from "@/components/toc";
import { TocItem } from "@/components/editor/type";
import { LinkPanel } from "@/components/editor/ui/link";
import { ColorPanel } from "@/components/editor/ui/text-color";
import { cn } from "@/lib";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { useIsMobile } from "@/hooks/use-mobile";

type LongFormEditorFields = {
    title?: string;
    htmlBody?: string;
    jsonBody?: JSONContent;
};

const LONG_FORM_TITLE_TOC_ID = "long-form-title";

interface Props {
    tocOpen: boolean;
    onTocOpenChange: (open: boolean) => void;
    content?: Content;
}

export function LongFormEditorShell({
    tocOpen,
    onTocOpenChange,
    content,
}: Props) {
    const { setValue, control, watch } = useFormContext<LongFormEditorFields>();
    const title = watch("title");
    const onUpdate = useCallback(
        (html: string, json: JSONContent) => {
            setValue("htmlBody", html, { shouldDirty: true, shouldValidate: true });
            setValue("jsonBody", json, { shouldDirty: true, shouldValidate: true });
        },
        [setValue],
    );
    const [findVisible, setFindVisible] = useState(false);
    const [findRequest, setFindRequest] = useState(0);
    const [toc, setToc] = useState<TocItem[]>([]);
    const isMobile = useIsMobile();
    const openFind = useCallback(() => {
        setFindVisible(true);
        setFindRequest((n) => n + 1);
    }, []);

    return (
        <div className="flex min-h-0 flex-1 overflow-hidden">
            <ToC.Root open={tocOpen} onOpenChange={onTocOpenChange}>
                <ToC.Header>
                    On this Page
                </ToC.Header>
                <ToC.Content
                    title={title?.trim() ? title : "Untitled"}
                    titleId={LONG_FORM_TITLE_TOC_ID}
                    toc={toc}
                />
            </ToC.Root>
            <div data-editor-scroll className="min-h-0 min-w-0 flex-1 overflow-y-auto">
                <article className="mx-auto w-full max-w-3xl space-y-2 px-6 pb-24 pt-10 sm:px-8 md:px-10 md:pb-32 lg:pb-40">
                    <Controller
                        name="title"
                        control={control}
                        render={({ field, fieldState }) => (
                            <Field>
                                <FieldLabel
                                    htmlFor={LONG_FORM_TITLE_TOC_ID}
                                    className="sr-only"
                                    aria-label="long-form-title"
                                >
                                    Title
                                </FieldLabel>
                                <Textarea
                                    {...field}
                                    value={field.value ?? ""}
                                    id={LONG_FORM_TITLE_TOC_ID}
                                    data-toc-id={LONG_FORM_TITLE_TOC_ID}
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
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />
                    <Editor.Root
                        className="min-h-[40vh]"
                        contentClassName="min-h-[40vh]"
                        onOpenFind={openFind}
                        setToc={setToc}
                        onUpdate={onUpdate}
                        content={content}
                    >
                        <FindAndReplaceControls
                            visible={findVisible}
                            focusRequest={findRequest}
                            onVisibleChange={setFindVisible}
                        />
                        {!isMobile ? (
                            <>
                                <EditorMenuBar.FloatingMenus />
                                <EditorMenuBar.BubbleMenus />
                            </>
                        ) : null}
                        <LinkPanel />
                        <ColorPanel />
                        <Editor.Body className="min-h-[40vh]" />
                        {isMobile && !findVisible ? (
                            <EditorMenuBar.Fixed onToggleFind={openFind} />
                        ) : null}
                    </Editor.Root>
                </article>
            </div>
        </div>
    );
}
