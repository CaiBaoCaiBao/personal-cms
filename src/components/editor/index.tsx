"use client";
import { extensions } from "./extension";
import {
    Content,
    Tiptap,
    TiptapContent,
    useEditor
} from "@tiptap/react";
import { cn } from "@/lib/utils";
import { JLFloatingMenu } from "./menu/floating-menu";

interface EditorRootProps {
    editable?: boolean;
    content?: Content;
    className?: string;
    onUpdate?: (html: string, json: Record<string, any>) => void;
    children: React.ReactNode;
}

function EditorRoot(props: EditorRootProps) {
    const {
        editable = true,
        content = '<p></p>',
        className,
        onUpdate,
        children,
    } = props;
    const editor = useEditor({
        extensions: extensions(),
        content,
        editable,
        immediatelyRender: false,
        onUpdate: ({ editor }) => {
            const html = editor.getHTML();
            const json = editor.getJSON();
            onUpdate?.(html, json);
        },
        editorProps: {
            attributes: {
                role: "textbox",
                class: "tiptap h-full min-h-full focus-visible:outline-none focus-visible:ring-0",
            }
        }
    })
    if (!editor) return null;
    return (
        <Tiptap editor={editor}>
            <div className={cn(className)}>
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
            className={cn("outline-none", props.className)}
        />
    )
}

const Editor = {
    Root: EditorRoot,
    Body: EditorBody,
    FloatingMenu: JLFloatingMenu,
}

export default Editor;