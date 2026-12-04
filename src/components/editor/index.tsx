"use client";

import { editorExtensions } from "./extension";
import {
    Content,
    Tiptap,
    TiptapContent,
    useEditor
} from "@tiptap/react";
import { cn } from "@/lib";
import style from "./style.module.css";
import { useRef } from "react";
import { TocItem } from "./type";

interface Props {
    editable?: boolean;
    content?: Content;
    children?: React.ReactNode;
    /** 外壳容器 class（高度、布局应加在这里） */
    className?: string;
    /** 可编辑区 ProseMirror class */
    contentClassName?: string;
    onUpdate?: (html: string, json: Record<string, any>) => void;
    onOpenFind?: () => void;
    setToc?: (toc: TocItem[]) => void;
}

function EditorRoot(props: Props) {
    const {
        children,
        editable = true,
        content = "<p></p>",
        className,
        contentClassName,
        onUpdate,
        onOpenFind,
        setToc
    } = props;
    const onOpenFindRef = useRef(onOpenFind);
    onOpenFindRef.current = onOpenFind;
    const editor = useEditor({
        extensions: editorExtensions({
            placeholder: "Please enter content...",
            setToc
        }),
        editable,
        immediatelyRender: false,
        content,
        editorProps: {
            attributes: {
                role: "textbox",
                class: cn(
                    style.tiptap,
                    "focus-visible:outline-none",
                    "focus-visible:ring-0",
                    contentClassName
                ),
            },
            handleKeyDown(_, event) {
                if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f") {
                    event.preventDefault();
                    onOpenFindRef.current?.();
                    return true;
                }
                return false;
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
            <div className={cn("flex min-h-full flex-1 flex-col typeset typeset-article", className)}>
                {children}
            </div>
        </Tiptap>
    )
}

function EditorBody(props: React.ComponentProps<typeof TiptapContent>) {
    return (
        <TiptapContent
            {...props}
            className={cn("min-h-0 flex-1", props.className)}
        />
    )
}

export const Editor = {
    Root: EditorRoot,
    Body: EditorBody,
}
