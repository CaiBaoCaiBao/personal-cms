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

            <div className="min-h-0 min-w-0 flex-1 overflow-y-auto pl-4">
                <div className="flex min-h-full flex-col gap-3">
                    <Textarea placeholder="Title" />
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
        </div>
    );
}
