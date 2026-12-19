"use client";

import { useState, useCallback, useMemo } from "react";
import Editor from "@/components/editor";
import { SmoothScrollArea } from "@/components/lenis/smooth-scroll-area";
import type { TocItem } from "@/components/toc/type";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
    TocRoot,
    TocContent,
    TocContentGroup,
    TocContentItem,
} from "@/components/toc";
import { useTocUpdate } from "@/components/toc/hook";
import { usePageState, usePageAction } from "./context";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { Link2 } from "lucide-react";
import { PublishPanel } from "./publish-panel";
import type { PageSchema } from "@/lib/schema/conent/page.schema";
import { useFormContext, Controller } from "react-hook-form";
import {
    Field,
    FieldLabel,
    FieldError,
    FieldSeparator,
} from "@/components/ui/field";
import type { Content } from "@tiptap/react";

const PAGE_TITLE_TOC_ID = "page-title";

export function EditPage() {
    const [editorToc, setEditorToc] = useState<TocItem[]>([]);
    const handleTocUpdate = useTocUpdate({ setEditorToc });
    const { tocOpen, publishOpen, savedStatus } = usePageState();
    const { setTocOpen, setPublishOpen } = usePageAction();

    const { control, setValue, watch, getValues } = useFormContext<PageSchema>();
    const initialContent = useMemo(
        () => getValues("body.jsonBody") as Content,
        [getValues],
    );
    const readOnly = savedStatus === "archived";

    const handleEditorUpdate = useCallback(
        (html: string, json: Record<string, unknown>) => {
            if (readOnly) return;
            setValue("body.htmlBody", html, {
                shouldDirty: true,
                shouldTouch: true,
            });
            setValue("body.jsonBody", json, {
                shouldDirty: true,
                shouldTouch: true,
            });
        },
        [readOnly, setValue],
    );

    const pageTitle = watch("content.title");

    const titleItem = useMemo((): TocItem => {
        const pastTitle = editorToc.some(
            (item) => item.isActive || item.isScrolledOver,
        );
        return {
            id: PAGE_TITLE_TOC_ID,
            textContent: pageTitle?.trim() || "Untitled",
            level: 1,
            itemIndex: 0,
            isActive: !pastTitle,
            isScrolledOver: pastTitle,
            source: "page",
        };
    }, [pageTitle, editorToc]);

    return (
        <div className="flex min-h-0 flex-1">
            <TocRoot
                open={tocOpen}
                onOpenChange={setTocOpen}
                className="border-r border-border"
            >
                <TocContent>
                    <TocContentGroup>
                        <TocContentItem
                            item={titleItem}
                            className="font-heading"
                        />
                        {editorToc.map((item) => (
                            <TocContentItem
                                key={item.id}
                                item={item}
                                className="font-heading"
                            />
                        ))}
                    </TocContentGroup>
                </TocContent>
            </TocRoot>
            <SmoothScrollArea data-editor-scroll className="min-w-0">
                <article
                    className={cn(
                        "typeset typeset-docs typeset-measure mx-auto grid w-full min-h-full flex-1",
                        "grid-rows-[auto_minmax(0,1fr)] gap-4",
                        "px-6 pb-12 pt-6 sm:px-8 md:px-10",
                    )}
                >
                    <div className="min-w-0 space-y-2">
                        <Controller
                            name="content.title"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field
                                    data-invalid={
                                        fieldState.invalid || undefined
                                    }
                                >
                                    <FieldLabel
                                        htmlFor={PAGE_TITLE_TOC_ID}
                                        className="sr-only"
                                    >
                                        Title
                                    </FieldLabel>
                                    <Textarea
                                        {...field}
                                        id={PAGE_TITLE_TOC_ID}
                                        data-toc-id={PAGE_TITLE_TOC_ID}
                                        value={field.value ?? ""}
                                        aria-label="Title"
                                        placeholder="Untitled"
                                        rows={1}
                                        autoComplete="off"
                                        readOnly={readOnly}
                                        aria-invalid={fieldState.invalid}
                                        className={cn(
                                            "resize-none rounded-sm border-0 px-2 py-2 shadow-none",
                                            "w-full min-w-0 max-w-full min-h-[2.75rem] font-heading field-sizing-content",
                                            "text-3xl font-semibold leading-[1.2] tracking-tight md:text-4xl",
                                            "whitespace-pre-wrap wrap-break-word placeholder:text-muted-foreground/30",
                                            "focus-visible:outline-none focus-visible:ring-0",
                                        )}
                                    />
                                    {fieldState.invalid && (
                                        <FieldError
                                            errors={[fieldState.error]}
                                        />
                                    )}
                                </Field>
                            )}
                        />
                        <FieldSeparator className="my-2" />
                        <Controller
                            name="path"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field
                                    data-invalid={
                                        fieldState.invalid || undefined
                                    }
                                >
                                    <FieldLabel
                                        htmlFor="page-path"
                                        className="sr-only"
                                    >
                                        Path
                                    </FieldLabel>
                                    <InputGroup
                                        className={cn(
                                            "h-7 max-w-sm overflow-hidden rounded-md border-transparent",
                                            "shadow-none transition-[background-color,box-shadow,border-color] duration-150",
                                            "hover:bg-muted/55",
                                            "has-[[data-slot=input-group-control]:focus-visible]:border-none",
                                            "has-[[data-slot=input-group-control]:focus-visible]:ring-0",
                                        )}
                                    >
                                        <InputGroupAddon
                                            align="inline-start"
                                            className="gap-1.5 pl-2 text-muted-foreground/55"
                                        >
                                            <Link2 className="size-3.5 opacity-70" />
                                            <span className="font-mono text-xs font-normal tracking-tight">
                                                /
                                            </span>
                                        </InputGroupAddon>
                                        <InputGroupInput
                                            {...field}
                                            id="page-path"
                                            value={field.value ?? ""}
                                            aria-label="Page path"
                                            placeholder="page-path"
                                            spellCheck={false}
                                            autoComplete="off"
                                            readOnly={readOnly}
                                            aria-invalid={fieldState.invalid}
                                            className={cn(
                                                "h-7 min-w-0 px-1 pr-2.5 font-mono text-xs tracking-tight",
                                                "text-muted-foreground placeholder:text-muted-foreground/35",
                                                "focus-visible:text-foreground",
                                            )}
                                        />
                                    </InputGroup>
                                    {fieldState.invalid && (
                                        <FieldError
                                            errors={[fieldState.error]}
                                        />
                                    )}
                                </Field>
                            )}
                        />
                    </div>
                    <Editor.Root
                        className="flex h-full min-h-0 flex-col"
                        content={initialContent}
                        editable={!readOnly}
                        onTocUpdate={handleTocUpdate}
                        onUpdate={handleEditorUpdate}
                    >
                        <Editor.Body className="h-full min-h-full [&_.tiptap]:h-full [&_.tiptap]:min-h-full" />
                        {!readOnly && (
                            <>
                                <Editor.FloatingMenu />
                                <Editor.BubbleMenu />
                                <Editor.FixedMenu />
                                <Editor.FixedMenuSpacer />
                            </>
                        )}
                    </Editor.Root>
                </article>
            </SmoothScrollArea>
            {!readOnly && (
                <PublishPanel
                    open={publishOpen}
                    onChangeOpen={setPublishOpen}
                />
            )}
        </div>
    );
}
