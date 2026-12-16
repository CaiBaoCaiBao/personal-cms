"use client";

import { useEditorState, useTiptap, type Editor } from "@tiptap/react";
import {
    useEffect,
    useLayoutEffect,
    useRef,
    type RefObject,
} from "react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { FIXED_SCOPES } from "../constant";
import {
    getItemsForScope,
    MenuToolbarItems,
} from "./menu-toolbar-items";
import {
    scheduleScrollCaretAboveFixedMenu,
    scrollCaretAboveFixedMenu,
} from "./scroll-caret-above-fixed-menu";

type FixedScope = (typeof FIXED_SCOPES)[number];

/** 供文章底边距 / tipTap padding / scroll-margin / 占位块共用 */
export const EDITOR_FIXED_MENU_HEIGHT_VAR = "--editor-fixed-menu-height";

function currentFixedScope(editor: Editor): FixedScope {
    return editor.isActive("heading") ? "h-fixed" : "p-fixed";
}

/** 把底栏高度写到 CSS 变量，内容区据此留白 */
function useFixedMenuHeightVar(hostRef: RefObject<HTMLElement | null>) {
    useLayoutEffect(() => {
        const host = hostRef.current;
        if (!host) return;

        const root = document.documentElement;
        const publish = () => {
            const height = Math.ceil(host.getBoundingClientRect().height);
            root.style.setProperty(
                EDITOR_FIXED_MENU_HEIGHT_VAR,
                `${height}px`,
            );
        };

        publish();
        const ro = new ResizeObserver(publish);
        ro.observe(host);

        return () => {
            ro.disconnect();
            root.style.removeProperty(EDITOR_FIXED_MENU_HEIGHT_VAR);
        };
    }, [hostRef]);
}

/** 键盘占用高度：layout 底到 visualViewport 底的差值 */
function useKeyboardInset(hostRef: RefObject<HTMLElement | null>) {
    useEffect(() => {
        const vv = window.visualViewport;
        if (!vv) return;

        const update = () => {
            const inset = Math.max(
                0,
                window.innerHeight - vv.height - vv.offsetTop,
            );
            if (hostRef.current) {
                hostRef.current.style.bottom = `${inset}px`;
            }
            // 键盘高度变化后立刻再校正一次光标
        };

        update();
        vv.addEventListener("resize", update);
        vv.addEventListener("scroll", update);
        window.addEventListener("resize", update);

        return () => {
            vv.removeEventListener("resize", update);
            vv.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, [hostRef]);
}

/**
 * 换行 / 选区 / 滚动后持续校正。
 * 连续回车时浏览器会在我们之后再次 scrollIntoView，必须跟滚动事件再抬一次。
 */
function useKeepCaretAboveFixedMenu(editor: Editor) {
    useEffect(() => {
        const onChange = () => {
            scheduleScrollCaretAboveFixedMenu(editor.view);
        };

        editor.on("selectionUpdate", onChange);
        editor.on("update", onChange);

        const scroller = editor.view.dom.closest(
            ".overflow-y-auto",
        ) as HTMLElement | null;

        const onScroll = () => {
            scrollCaretAboveFixedMenu(editor.view);
        };
        scroller?.addEventListener("scroll", onScroll, { passive: true });

        const vv = window.visualViewport;
        const onViewport = () => {
            scheduleScrollCaretAboveFixedMenu(editor.view);
        };
        vv?.addEventListener("resize", onViewport);
        vv?.addEventListener("scroll", onViewport);

        return () => {
            editor.off("selectionUpdate", onChange);
            editor.off("update", onChange);
            scroller?.removeEventListener("scroll", onScroll);
            vv?.removeEventListener("resize", onViewport);
            vv?.removeEventListener("scroll", onViewport);
        };
    }, [editor]);
}

function FixedMenuBar({ editor }: { editor: Editor }) {
    const hostRef = useRef<HTMLDivElement>(null);
    const scope = useEditorState({
        editor,
        selector: ({ editor: current }) => currentFixedScope(current),
    });
    const items = getItemsForScope(scope);
    const focused = useEditorState({
        editor,
        selector: ({ editor: current }) => current.isFocused,
    });

    useFixedMenuHeightVar(hostRef);
    useKeyboardInset(hostRef);
    useKeepCaretAboveFixedMenu(editor);

    if (!editor.isEditable) return null;

    return (
        <div
            ref={hostRef}
            data-slot="editor-fixed-menu-host"
            className={cn(
                "fixed inset-x-0 z-40 border-t bg-background/95 backdrop-blur-sm",
                "pb-[env(safe-area-inset-bottom)]",
                !focused && "opacity-90",
            )}
        >
            <div className="overflow-x-auto px-2 py-1.5">
                <MenuToolbarItems
                    editor={editor}
                    items={items}
                    slot="editor-fixed-menu"
                    className="w-max min-w-full justify-start gap-1.5 rounded-none border-0 bg-transparent p-0 shadow-none"
                />
            </div>
        </div>
    );
}

/** 文档流占位：保证滚到底时最后一行也能抬到固定底栏上方 */
export function FixedMenuSpacer() {
    const isMobile = useIsMobile();
    if (!isMobile) return null;

    return (
        <div
            aria-hidden
            data-slot="editor-fixed-menu-spacer"
            className="pointer-events-none w-full shrink-0"
            style={{
                height:
                    "calc(var(--editor-fixed-menu-height, 3.5rem) + 1.25rem)",
            }}
        />
    );
}

/** 手机端全宽固定底栏；避开系统选区工具栏与软键盘 */
export function JLFixedMenu() {
    const { editor } = useTiptap();
    const isMobile = useIsMobile();

    if (!isMobile || !editor) return null;

    return <FixedMenuBar editor={editor} />;
}
