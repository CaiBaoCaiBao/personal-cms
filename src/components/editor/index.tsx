"use client";
import { extensions } from "./extension";
import {
    Content,
    Tiptap,
    TiptapContent,
    useEditor
} from "@tiptap/react";
import type { TableOfContentData } from "@tiptap/extension-table-of-contents";
import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";
import { JLFloatingMenu } from "./menu/floating-menu";
import { JLBubbleMenu } from "./menu/bubble-menu";
import { JLFixedMenu, FixedMenuSpacer } from "./menu/fixed-menu";
import { MenuScrollSync } from "./menu/menu-scroll-sync";
import {
    scheduleScrollCaretAboveFixedMenu,
    scrollCaretAboveFixedMenu,
} from "./menu/scroll-caret-above-fixed-menu";

interface EditorRootProps {
    editable?: boolean;
    content?: Content;
    className?: string;
    children: React.ReactNode;
    onUpdate?: (html: string, json: Record<string, any>) => void;
    /** TipTap TableOfContents 原始数据；页面侧用 mapEditorTocItems 转成 TocItem */
    onTocUpdate?: (items: TableOfContentData) => void;
}

function EditorRoot(props: EditorRootProps) {
    const {
        editable = true,
        content = '<p></p>',
        className,
        children,
        onUpdate,
        onTocUpdate,
    } = props;
    const onTocUpdateRef = useRef(onTocUpdate);
    useEffect(() => {
        onTocUpdateRef.current = onTocUpdate;
    }, [onTocUpdate]);

    const editor = useEditor({
        extensions: extensions({
            setTocItems: (items) => {
                onTocUpdateRef.current?.(items);
            },
        }),
        content,
        editable,
        immediatelyRender: false,
        onUpdate: ({ editor }) => {
            const html = editor.getHTML();
            const json = editor.getJSON();
            onUpdate?.(html, json);
            // 与 FixedMenu 解耦，保证挂在同一 editor 实例上
            scheduleScrollCaretAboveFixedMenu(editor.view);
        },
        onSelectionUpdate: ({ editor }) => {
            scheduleScrollCaretAboveFixedMenu(editor.view);
        },
        editorProps: {
            attributes: {
                role: "textbox",
                class: "tiptap h-full min-h-full focus-visible:outline-none focus-visible:ring-0",
            },
            // 能抬就抬；抬不了（坐标未就绪）返回 false，别卡死默认滚动
            handleScrollToSelection: (view) => {
                return scrollCaretAboveFixedMenu(view);
            },
        },
    })
    if (!editor) return null;
    return (
        <Tiptap editor={editor}>
            <div className={cn(className)}>
                <MenuScrollSync />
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
    BubbleMenu: JLBubbleMenu,
    FixedMenu: JLFixedMenu,
    FixedMenuSpacer: FixedMenuSpacer,
}

export default Editor;