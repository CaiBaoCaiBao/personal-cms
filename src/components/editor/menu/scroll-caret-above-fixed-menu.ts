import type { EditorView } from "@tiptap/pm/view";
import type { LenisHostElement } from "@/components/lenis/smooth-scroll-area";

/** 光标与底栏 / 视口顶边的最小空隙 */
const GAP = 28;

/** Enter 后多跟几帧，盖过浏览器二次 scrollIntoView */
const CORRECT_FRAMES = 8;

function getFixedMenuHost(): HTMLElement | null {
    return document.querySelector("[data-slot='editor-fixed-menu-host']");
}

function getEditorScroller(view: EditorView): LenisHostElement | null {
    return view.dom.closest(".overflow-y-auto");
}

function scrollBy(scroller: LenisHostElement, delta: number) {
    if (Math.abs(delta) < 0.5) return;
    const lenis = scroller.__lenis;
    if (lenis) {
        // 连续回车后内容变高，Lenis 的 limit 不会立刻更新，不 resize 会被钳在 0
        lenis.resize();
        lenis.scrollTo(lenis.scroll + delta, { immediate: true, force: true });
    } else {
        scroller.scrollTop += delta;
    }
}

export type ScrollCaretOptions = {
    /**
     * `both`：底栏上方 + 滚动容器顶边内（输入 / scrollIntoView）
     * `bar`：只抬出底栏（键盘 inset 变化时用，不跟手势抢滚动）
     */
    edges?: "both" | "bar";
};

/**
 * 校正光标相对 Fixed 底栏的位置。
 *
 * 只有真正滚动了才返回 true；坐标未就绪时返回 false，别卡死 PM 默认滚动。
 */
export function scrollCaretAboveFixedMenu(
    view: EditorView,
    options: ScrollCaretOptions = {},
): boolean {
    const { edges = "both" } = options;
    const host = getFixedMenuHost();
    if (!host || !view.dom.isConnected) return false;

    const scroller = getEditorScroller(view);
    if (!scroller) return false;

    const { from } = view.state.selection;
    let coords: { top: number; bottom: number };
    try {
        coords = view.coordsAtPos(from);
    } catch {
        return false;
    }

    if (coords.bottom === 0 && coords.top === 0) return false;

    const barTop = host.getBoundingClientRect().top;

    const below = coords.bottom - (barTop - GAP);
    if (below > 0) {
        scrollBy(scroller, below);
        return true;
    }

    // 用户手势滚动时允许光标滑出顶边；仅在主动「跟选区」时才拉回
    if (edges === "both") {
        const scrollerTop = scroller.getBoundingClientRect().top;
        const above = scrollerTop + GAP - coords.top;
        if (above > 0) {
            scrollBy(scroller, -above);
            return true;
        }
    }

    return false;
}

/** 连续多帧校正，并在首帧强制 Lenis resize */
export function scheduleScrollCaretAboveFixedMenu(view: EditorView) {
    let frame = 0;
    const tick = () => {
        const scroller = getEditorScroller(view);
        scroller?.__lenis?.resize();
        scrollCaretAboveFixedMenu(view);
        frame += 1;
        if (frame < CORRECT_FRAMES) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}
