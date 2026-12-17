"use client";

import { useLenis } from "lenis/react";
import { useTiptap } from "@tiptap/react";
import { useEffect } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useThrottle } from "@/hooks/use-throttle";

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
 * 桌面 Floating/Bubble：Lenis + visualViewport 变化时重算位置。
 * 滚动中节流 dispatch，避免每帧打 ProseMirror transaction。
 * 手机改用 Fixed 底栏，这里直接跳过。
 */
export function MenuScrollSync() {
    const { editor } = useTiptap();
    const isMobile = useIsMobile();

    const { throttledFn: syncMenuPosition } = useThrottle(
        () => {
            if (!editor || editor.isDestroyed) return;
            requestMenuPositionUpdate(editor);
        },
        80,
        { leading: true, trailing: true },
    );

    useLenis((lenis) => {
        if (isMobile || !editor || !lenis.isScrolling) return;
        syncMenuPosition();
    }, [editor, isMobile, syncMenuPosition]);

    useEffect(() => {
        if (isMobile || !editor) return;

        const vv = window.visualViewport;
        const onViewportChange = () => syncMenuPosition();

        vv?.addEventListener("resize", onViewportChange);
        vv?.addEventListener("scroll", onViewportChange);
        window.addEventListener("resize", onViewportChange);

        return () => {
            vv?.removeEventListener("resize", onViewportChange);
            vv?.removeEventListener("scroll", onViewportChange);
            window.removeEventListener("resize", onViewportChange);
        };
    }, [editor, isMobile, syncMenuPosition]);

    return null;
}
