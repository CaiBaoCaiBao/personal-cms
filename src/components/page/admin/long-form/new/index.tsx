"use client";

import { Editor } from "@/components/editor";
import { useCallback, useState } from "react";
import { useNewLongFormActions, useNewLongFormState } from "./context";
import { EditorMenuBar } from "@/components/editor/menu";
import { Textarea } from "@/components/ui/textarea";
import { FindAndReplaceControls } from "@/components/editor/ui/find-and-replace";
import { ToC } from "@/components/toc";
import { TocItem } from "@/components/editor/type";
import { LinkPanel } from "@/components/editor/ui/link";
import { cn } from "@/lib";

export function NewLongForm() {
    const { tocOpen } = useNewLongFormState();
    const { setContent, setTocOpen } = useNewLongFormActions();
    const onUpdate = useCallback((html: string, json: Record<string, any> | null) => {
        setContent(html, json);
    }, [setContent]);
    const [findVisible, setFindVisible] = useState(false);
    const [findRequest, setFindRequest] = useState(0);
    const [toc, setToc] = useState<TocItem[]>([]);

    return (
        <div className="flex min-h-0 flex-1">
            <ToC toc={toc} open={tocOpen} onOpenChange={setTocOpen} />

            <div className="min-h-0 min-w-0 flex-1 overflow-y-auto px-2">
                <Textarea
                    aria-label="Title"
                    placeholder="Title"
                    rows={1}
                    className={cn(
                        "min-h-0 resize-none rounded-none border-0 px-0 py-2 shadow-none",
                        "focus-visible:outline-none focus-visible:ring-0 focus-visible:border-transparent",
                        "placeholder:text-muted-foreground/40 dark:bg-transparent bg-transparent",
                        "font-heading text-[1.75em] md:text-[1.75em] font-semibold"
                    )}
                />
                <Editor.Root
                    className="min-h-0 flex-1"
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
                    <Editor.Body />
                </Editor.Root>
            </div>
        </div>
    );
}
