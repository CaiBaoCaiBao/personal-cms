"use client";
import { extensions } from "./extension";
import {
    Content,
    Tiptap,
    TiptapContent,
    useEditor
} from "@tiptap/react";
import { cn } from "@/lib/utils";
import { useRef } from "react";

import "./editor.css";

interface EditorRootProps {
    editable?: boolean;
    content?: Content;
    className?: string;
    children: React.ReactNode;
    onUpdate?: (html: string, json: Record<string, any>) => void;
}

function EditorRoot(props: EditorRootProps) {
    const {
        editable = true,
        content = '<p></p>',
        className,
        children,
        onUpdate,
    } = props;

    const onUpdateRef = useRef(onUpdate);
    onUpdateRef.current = onUpdate;

    const editor = useEditor({
        extensions: extensions({}),
        content: content,
        editable,
        immediatelyRender: false,
        onUpdate: ({ editor }) => {
            const html = editor.getHTML();
            const json = editor.getJSON();
            onUpdateRef.current?.(html,json);
        },
        editorProps: {
            attributes: {
                role: "textbox",
                class: "tiptap min-h-full focus-visible:outline-none focus-visible:ring-0",
            },
        },
    });

    if (!editor) return null;

    return (
        <Tiptap editor={editor}>
            <div className={cn("flex min-w-0 flex-col", className)}>
                {children}
            </div>
        </Tiptap>
    )
}

function EditorBody(props: React.ComponentProps<typeof TiptapContent>) {
    return (
        <TiptapContent
            {...props}
            role={props.role ?? "textbox"}
            className={cn("min-h-full outline-none", props.className)}
        />
    )
}

const Editor = {
    Root: EditorRoot,
    Body: EditorBody,
}

export default Editor;