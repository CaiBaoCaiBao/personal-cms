const MOBILE_BREAKPOINT = 768;

function getScroller(prose: HTMLElement) {
    return (
        prose.closest<HTMLElement>("[data-editor-scroll]")
        ?? prose.closest<HTMLElement>(".overflow-y-auto")
        ?? prose.closest<HTMLElement>(".overflow-auto")
    );
}

export function placeFindPanel(
    panel: HTMLElement,
    searchRow: HTMLElement | null,
    prose: HTMLElement,
    scroller: Element | null,
) {
    const vv = window.visualViewport;
    const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
    const content = prose.getBoundingClientRect();
    const port = scroller instanceof HTMLElement
        ? scroller.getBoundingClientRect()
        : new DOMRect(0, 0, window.innerWidth, window.innerHeight);

    if (isMobile) {
        // 顶部通栏；键盘弹起时跟 visualViewport（查找打开时 FixedMenu 已隐藏）
        const offsetTop = vv?.offsetTop ?? 0;
        const offsetLeft = vv?.offsetLeft ?? 0;
        const viewWidth = vv?.width ?? window.innerWidth;
        const inset = 8;
        const top = Math.max(offsetTop + inset, port.top + inset);
        panel.style.top = `${top}px`;
        panel.style.left = `${offsetLeft + inset}px`;
        panel.style.right = "auto";
        panel.style.width = `${Math.max(0, viewWidth - inset * 2)}px`;
    } else {
        const top = Math.max(content.top, port.top + 12);
        const right = Math.max(12, window.innerWidth - content.right + 12);
        panel.style.top = `${top}px`;
        panel.style.right = `${right}px`;
        panel.style.left = "auto";
        panel.style.width = "";
    }

    if (!searchRow) return;
    const reserved = Math.ceil(
        searchRow.getBoundingClientRect().bottom - panel.getBoundingClientRect().top,
    );
    // 桌面：给正文留出顶栏；移动：面板是视口顶 overlay，不顶开内容
    const padding = isMobile ? 0 : reserved;
    if (prose.style.paddingTop !== `${padding}px`) {
        prose.style.paddingTop = `${padding}px`;
    }
}

export function observeFindPanelPosition(
    prose: HTMLElement,
    getPanel: () => HTMLElement | null,
    getSearchRow: () => HTMLElement | null,
) {
    const scroller = getScroller(prose);
    const update = () => {
        const panel = getPanel();
        if (!panel) return;
        placeFindPanel(panel, getSearchRow(), prose, scroller);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(prose);
    if (scroller) {
        observer.observe(scroller);
        scroller.addEventListener("scroll", update, { passive: true });
    }
    window.addEventListener("resize", update);
    const vv = window.visualViewport;
    vv?.addEventListener("resize", update);
    vv?.addEventListener("scroll", update);
    return () => {
        prose.style.paddingTop = "";
        observer.disconnect();
        if (scroller) {
            scroller.removeEventListener("scroll", update);
        }
        window.removeEventListener("resize", update);
        vv?.removeEventListener("resize", update);
        vv?.removeEventListener("scroll", update);
    };
}
