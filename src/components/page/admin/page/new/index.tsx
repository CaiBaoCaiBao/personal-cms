"use client";

import { useState } from "react";
import Editor from "@/components/editor";
import { SmoothScrollArea } from "@/components/lenis/smooth-scroll-area";
import type { TocItem } from "@/components/toc/type";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
    TocRoot,
    TocHeader,
    TocContent,
    TocContentGroup,
    TocContentItem,
} from "@/components/toc";
import { useTocUpdate } from "@/components/toc/hook";
import { usePageState,usePageAction } from "./context";

const titleClassName = cn(
    "field-sizing-content min-h-[2.75rem] w-full resize-none rounded-none border-0 bg-transparent px-0 py-1 shadow-none",
    "font-heading text-3xl font-semibold leading-[1.2] tracking-tight md:text-4xl",
    "placeholder:text-muted-foreground/30",
    "focus-visible:border-transparent focus-visible:outline-none focus-visible:ring-0",
    "dark:bg-transparent",
);

export function NewPage() {
    const [editorToc, setEditorToc] = useState<TocItem[]>([]);
    const handleTocUpdate = useTocUpdate({ setEditorToc });
    const { tocOpen } = usePageState();
    const { setTocOpen } = usePageAction();

    return (
        <div className="flex min-h-0 flex-1">
            <TocRoot open={tocOpen} onOpenChange={setTocOpen}>
                <TocHeader>On This Page</TocHeader>
                <TocContent>
                    <TocContentGroup>
                        {editorToc.map((item) => (
                            <TocContentItem key={item.id} item={item} />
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
                    <div className="min-w-0">
                        <Textarea
                            aria-label="Title"
                            placeholder="Untitled"
                            rows={1}
                            autoComplete="off"
                            className={titleClassName}
                        />
                    </div>

                    <Editor.Root
                        className="flex h-full min-h-0 flex-col"
                        onTocUpdate={handleTocUpdate}
                    >
                        <Editor.Body className="h-full min-h-full [&_.tiptap]:h-full [&_.tiptap]:min-h-full" />
                        <Editor.FloatingMenu />
                        <Editor.BubbleMenu />
                        <Editor.FixedMenu />
                        <Editor.FixedMenuSpacer />
                    </Editor.Root>
                </article>
            </SmoothScrollArea>
        </div>
    );
}
