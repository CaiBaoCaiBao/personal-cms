"use client";

import { Editor } from "@/components/editor";
import { useCallback } from "react";
import { useNewLongFormActions } from "./context";
import { EditorMenuBar } from "@/components/editor/menu";

export function NewLongForm() {
    const { setContent } = useNewLongFormActions();
    const onUpdate = useCallback((html: string, json: Record<string, any> | null) => {
        setContent(html, json);
    }, [setContent]);
    return (
        <>
            <Editor.Root
                onUpdate={onUpdate}
                contentClassName="flex min-h-full flex-1 flex-col py-2"
            >
                <EditorMenuBar.Fixed />
                <Editor.Body />
            </Editor.Root>
        </>
    )
}
