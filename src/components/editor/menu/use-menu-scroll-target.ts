"use client";

import { useLenis } from "lenis/react";

/**
 * TipTap Floating/Bubble 默认听 window.scroll；后台编辑区滚动在嵌套 Lenis 容器上。
 * 把该容器作为 scrollTarget，菜单才能跟着内容走。
 */
export function useMenuScrollTarget(): HTMLElement | Window {
    const lenis = useLenis();
    return lenis?.rootElement ?? window;
}
