"use client";

import { useMemo } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useMenuScrollTarget } from "./use-menu-scroll-target";

/** Floating UI 用的可视区矩形；读 visualViewport，软键盘弹起时会变矮 */
function visualViewportRootBoundary() {
    return {
        get x() {
            return window.visualViewport?.offsetLeft ?? 0;
        },
        get y() {
            return window.visualViewport?.offsetTop ?? 0;
        },
        get width() {
            return window.visualViewport?.width ?? window.innerWidth;
        },
        get height() {
            return window.visualViewport?.height ?? window.innerHeight;
        },
    };
}

const VIEWPORT_PADDING = 8;

type MenuFloatingOptions = {
    strategy: "absolute";
    placement: "top-start" | "bottom-start";
    offset: number;
    flip: {
        padding: number;
        rootBoundary: ReturnType<typeof visualViewportRootBoundary>;
        fallbackPlacements: Array<"top-start" | "bottom-start" | "top" | "bottom">;
    };
    shift: {
        padding: number;
        rootBoundary: ReturnType<typeof visualViewportRootBoundary>;
    };
    inline: boolean;
    scrollTarget: HTMLElement | Window;
};

/** Floating / Bubble 共用：贴边 flip+shift，边界跟 visualViewport（避开软键盘） */
export function useMenuFloatingOptions(): MenuFloatingOptions {
    const isMobile = useIsMobile();
    const scrollTarget = useMenuScrollTarget();

    return useMemo(
        () => ({
            strategy: "absolute",
            // 移动端优先光标上方，减少伸进键盘
            placement: isMobile ? "top-start" : "bottom-start",
            offset: 8,
            flip: {
                padding: VIEWPORT_PADDING,
                rootBoundary: visualViewportRootBoundary(),
                fallbackPlacements: isMobile
                    ? ["bottom-start", "top-start", "bottom"]
                    : ["top-start", "bottom-start", "top"],
            },
            shift: {
                padding: VIEWPORT_PADDING,
                rootBoundary: visualViewportRootBoundary(),
            },
            inline: true,
            scrollTarget,
        }),
        [isMobile, scrollTarget],
    );
}
