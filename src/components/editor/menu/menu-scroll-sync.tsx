"use client";

import { useLenis } from "lenis/react";
import { useTiptap } from "@tiptap/react";
import { useEffect } from "react";
import { useIsMobile } from "@/hooks/use-mobile";

/** 与 FloatingMenu / BubbleMenu 的 pluginKey 保持一致 */
export const FLOATING_MENU_PLUGIN_KEY = "jl-floating";
export const BUBBLE_MENU_PLUGIN_KEY = "jl-bubble";

function requestMenuPositionUpdate(
    editor: NonNullable<ReturnType<typeof useTiptap>["editor"]>,
) {
    if (editor.isDestroyed) return;

    const tr = editor.state.tr
        .setMeta(FLOATING_MENU_PLUGIN_KEY, "updatePosition")
        .setMeta(BUBBLE_MENU_PLUGIN_KEY, "updatePosition");
    editor.view.dispatch(tr);
}

/**
 * 桌面 Floating/Bubble：Lenis + visualViewport 变化时立刻重算位置。
 * 手机改用 Fixed 底栏，这里直接跳过。
 */
export function MenuScrollSync() {
    const { editor } = useTiptap();
    const isMobile = useIsMobile();

    useLenis((lenis) => {
        if (isMobile || !editor || !lenis.isScrolling) return;
        requestMenuPositionUpdate(editor);
    }, [editor, isMobile]);

    useEffect(() => {
        if (isMobile || !editor) return;

        const vv = window.visualViewport;
        const onViewportChange = () => requestMenuPositionUpdate(editor);

        vv?.addEventListener("resize", onViewportChange);
        vv?.addEventListener("scroll", onViewportChange);
        window.addEventListener("resize", onViewportChange);

        return () => {
            vv?.removeEventListener("resize", onViewportChange);
            vv?.removeEventListener("scroll", onViewportChange);
            window.removeEventListener("resize", onViewportChange);
        };
    }, [editor, isMobile]);

    return null;
}
