"use client";

import {
    Fragment,
    useLayoutEffect,
    useMemo,
    useRef,
    type RefObject,
} from "react";
import { useTiptap, type Editor } from "@tiptap/react";
import { MenuDropdown } from "./menu-dropdown";
import { editorMenuConfig } from "../editor.config";
import { MenuBtn } from "./menu-btn";
import { menuCommands, type MenuCommand } from "./menu-commands";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib";

/** 与 bubble-menu 同一套工具条外观（滚动发生在边框内） */
const fixedToolbarShellClassName =
    "max-w-full overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-md";

const fixedToolbarGroups = editorMenuConfig
    .map((group) => ({
        id: group.id,
        children: group.children.filter((btn) => btn.scope.includes("fixed")),
    }))
    .filter((group) => group.children.length > 0);

/** 光标与 FixedMenu 顶部之间的最小间距 */
const CARET_GAP_PX = 12;

interface Props {
    className?: string;
    findOpen?: boolean;
    onToggleFind?: () => void;
}

function FixedDivider() {
    return <span aria-hidden className="mx-0.5 h-4 w-px shrink-0 bg-border" />;
}

function getEditorScroller(editor: Editor) {
    return (
        editor.view.dom.closest<HTMLElement>("[data-editor-scroll]")
        ?? editor.view.dom.closest<HTMLElement>(".overflow-y-auto")
    );
}

/** 软键盘顶起菜单后，把被挡住的光标滚到菜单上方。 */
function ensureCaretAboveBar(editor: Editor, bar: HTMLElement) {
    if (!editor.isFocused || editor.isDestroyed) return;
    try {
        const caret = editor.view.coordsAtPos(editor.state.selection.head);
        const overlap = caret.bottom - (bar.getBoundingClientRect().top - CARET_GAP_PX);
        if (overlap <= 0) return;
        const scroller = getEditorScroller(editor);
        if (!scroller) return;
        scroller.scrollTop += overlap;
    } catch {
        // coordsAtPos 在销毁/非法 pos 时可能抛错
    }
}

/**
 * 钉在 visualViewport 底部，软键盘弹起时跟着上移；
 * spacer = 菜单高度 + 键盘 inset，保证文末也有足够滚动余量；
 * 同帧内再校正滚动，避免菜单遮住输入光标。
 * 直接改 DOM，避免输入时 setState 造成抖动。
 */
function useFixedMenuViewport(
    barRef: RefObject<HTMLDivElement | null>,
    spacerRef: RefObject<HTMLDivElement | null>,
    editor: Editor | null,
) {
    useLayoutEffect(() => {
        const bar = barRef.current;
        const spacer = spacerRef.current;
        if (!bar || !spacer) return;

        let raf = 0;
        let lastBottom = Number.NaN;
        let lastLeft = Number.NaN;
        let lastWidth = Number.NaN;
        let lastSpacer = Number.NaN;
        let lastScrollPad = Number.NaN;

        const pin = () => {
            const vv = window.visualViewport;
            const offsetTop = vv?.offsetTop ?? 0;
            const height = vv?.height ?? window.innerHeight;
            const left = vv?.offsetLeft ?? 0;
            const width = vv?.width ?? window.innerWidth;
            // layout viewport 底部到 visual viewport 底部的距离 ≈ 键盘高度
            const bottom = Math.max(0, window.innerHeight - offsetTop - height);

            // 用「未变化则跳过」；NaN 比较为 false，首帧会正确写入样式
            if (!(
                Math.abs(bottom - lastBottom) < 0.5
                && Math.abs(left - lastLeft) < 0.5
                && Math.abs(width - lastWidth) < 0.5
            )) {
                lastBottom = bottom;
                lastLeft = left;
                lastWidth = width;
                bar.style.bottom = `${bottom}px`;
                bar.style.left = `${left}px`;
                bar.style.width = `${width}px`;
            }

            return bottom;
        };

        const syncSpacer = (keyboardInset: number) => {
            const menuHeight = bar.offsetHeight;
            // 文末需要「菜单 + 键盘」的可滚空间，否则 scrollTop 加不动
            const nextSpacer = Math.round(menuHeight + keyboardInset);
            if (!(Math.abs(nextSpacer - lastSpacer) < 0.5)) {
                lastSpacer = nextSpacer;
                spacer.style.height = `${nextSpacer}px`;
            }

            const scroller = editor && !editor.isDestroyed
                ? getEditorScroller(editor)
                : null;
            if (scroller && !(Math.abs(menuHeight - lastScrollPad) < 0.5)) {
                lastScrollPad = menuHeight;
                scroller.style.scrollPaddingBottom = `${menuHeight}px`;
            }
        };

        const apply = () => {
            raf = 0;
            const keyboardInset = pin();
            syncSpacer(keyboardInset);
            if (editor && !editor.isDestroyed) {
                ensureCaretAboveBar(editor, bar);
            }
        };

        const sync = () => {
            if (raf) return;
            raf = window.requestAnimationFrame(apply);
        };

        bar.style.position = "fixed";
        bar.style.top = "auto";
        bar.style.zIndex = "40";
        apply();

        const vv = window.visualViewport;
        vv?.addEventListener("resize", sync);
        vv?.addEventListener("scroll", sync);
        window.addEventListener("resize", sync);

        const ro = new ResizeObserver(sync);
        ro.observe(bar);

        if (editor && !editor.isDestroyed) {
            editor.on("selectionUpdate", sync);
            editor.on("update", sync);
        }

        return () => {
            if (raf) window.cancelAnimationFrame(raf);
            vv?.removeEventListener("resize", sync);
            vv?.removeEventListener("scroll", sync);
            window.removeEventListener("resize", sync);
            ro.disconnect();
            if (editor && !editor.isDestroyed) {
                editor.off("selectionUpdate", sync);
                editor.off("update", sync);
                const scroller = getEditorScroller(editor);
                if (scroller) scroller.style.scrollPaddingBottom = "";
            }
        };
    }, [barRef, spacerRef, editor]);
}

export function FixedMenu({ className, findOpen = false, onToggleFind }: Props) {
    const { editor } = useTiptap();
    const barRef = useRef<HTMLDivElement>(null);
    const spacerRef = useRef<HTMLDivElement>(null);
    useFixedMenuViewport(barRef, spacerRef, editor);

    const commands = useMemo<Record<string, MenuCommand>>(
        () => ({
            ...menuCommands,
            find: {
                run: () => onToggleFind?.(),
                isActive: () => findOpen,
            },
        }),
        [findOpen, onToggleFind],
    );

    return (
        <>
            <div
                ref={spacerRef}
                aria-hidden
                className="shrink-0"
            />
            <div
                ref={barRef}
                data-slot="editor-fixed-menu"
                className={cn(
                    "border-t border-border/60 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm select-none",
                    className,
                )}
            >
                <div className="px-3 py-2">
                    <div className={fixedToolbarShellClassName}>
                        <ScrollArea className="w-full whitespace-nowrap [&_[data-slot=scroll-area-scrollbar]]:hidden">
                            <div className="flex w-max items-center gap-0.5 p-1">
                                {fixedToolbarGroups.map((group, index) => (
                                    <Fragment key={group.id}>
                                        {index > 0 ? <FixedDivider /> : null}
                                        <div className="flex shrink-0 items-center gap-0.5">
                                            {group.children.map((btn) => {
                                                const command = commands[btn.id];
                                                if (btn.items?.length) {
                                                    return (
                                                        <MenuDropdown
                                                            key={btn.id}
                                                            editor={editor}
                                                            compact
                                                            item={{
                                                                id: btn.id,
                                                                label: btn.label,
                                                                icon: btn.icon,
                                                                items: btn.items,
                                                            }}
                                                        />
                                                    );
                                                }
                                                if (!command) return null;
                                                return (
                                                    <MenuBtn
                                                        key={btn.id}
                                                        editor={editor}
                                                        compact
                                                        item={btn}
                                                        command={command}
                                                    />
                                                );
                                            })}
                                        </div>
                                    </Fragment>
                                ))}
                            </div>
                        </ScrollArea>
                    </div>
                </div>
            </div>
        </>
    );
}
