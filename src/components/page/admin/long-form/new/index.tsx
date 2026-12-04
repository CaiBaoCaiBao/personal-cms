"use client";

import { Editor } from "@/components/editor";
import { useCallback } from "react";
import { useNewLongFormActions } from "./context";
import { EditorMenuBar } from "@/components/editor/menu";
import { Textarea } from "@/components/ui/textarea";
import { FindAndReplaceControls } from "@/components/find-and-replace";
import { useState } from "react";

export function NewLongForm() {
    const { setContent } = useNewLongFormActions();
    const onUpdate = useCallback((html: string, json: Record<string, any> | null) => {
        setContent(html, json);
    }, [setContent]);
    const [findVisible, setFindVisible] = useState(false);
    const [findRequest, setFindRequest] = useState(0);
    return (
        <>
            <Textarea placeholder="" />
            <Editor.Root
                onOpenFind={() => {
                    setFindVisible(true);
                    setFindRequest((n) => n + 1);
                }}
                onUpdate={onUpdate}
                contentClassName="flex min-h-full flex-1 flex-col"
            >
                <FindAndReplaceControls
                    visible={findVisible}
                    focusRequest={findRequest}
                    onVisibleChange={setFindVisible}
                />
                <EditorMenuBar.FloatingMenus />
                <EditorMenuBar.BubbleMenus />
                <Editor.Body />
            </Editor.Root>
        </>
    )
}
