"use client";

import { Editor } from "@/components/editor";
import { useCallback } from "react";
import { useNewLongFormActions } from "./context";

export function NewLongForm() {
    const { setContent } = useNewLongFormActions();
    const onUpdate = useCallback((html: string, json: Record<string, any> | null) => {
        setContent(html, json);
    }, [setContent]);
    return (
        <>
            <Editor.Root onUpdate={onUpdate}>
                <Editor.Body />
            </Editor.Root>
        </>
    )
}