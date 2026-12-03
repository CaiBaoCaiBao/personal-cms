"use client";

import { editorExtensions } from "./extension";
import {
    Content,
    Tiptap,
    TiptapContent,
    useEditor
} from "@tiptap/react";
import { cn } from "@/lib";

interface Props {
    editable?: boolean;
    content?: Content;
    children?: React.ReactNode;
    className?: string;
    onUpdate?: (html: string, json: Record<string, any>) => void;
}

function EditorRoot(props: Props) {
    const {
        children,
        editable = true,
        content = "<p></p>",
        className,
        onUpdate
    } = props;
    const editor = useEditor({
        extensions: editorExtensions({}),
        editable,
        immediatelyRender: false,
        content,
        editorProps: {
            attributes: {
                role: "textbox",
                class: cn(
                    "focus-visible:outline-none",
                    "focus-visible:ring-0",
                    className
                ),
            }
        },
        onUpdate: ({ editor }) => {
            const html = editor.getHTML();
            const json = editor.getJSON();
            onUpdate?.(html, json);
        }
    });
    if (!editor) return null;

    return (
        <Tiptap editor={editor}>
            <div className="flex h-full min-h-0 flex-1 flex-col">
                {children}
            </div>
        </Tiptap>
    )
}

function EditorBody(props: React.ComponentProps<typeof TiptapContent>) {
    return (<TiptapContent
        {...props}
        className={cn(props.className)}
    />)

}

export const Editor = {
    Root: EditorRoot,
    Body: EditorBody,
}