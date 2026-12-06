export function placeFindPanel(
    panel: HTMLElement,
    searchRow: HTMLElement | null,
    prose: HTMLElement,
    scroller: Element | null,
) {
    const content = prose.getBoundingClientRect();
    const port = scroller instanceof HTMLElement
        ? scroller.getBoundingClientRect()
        : new DOMRect(0, 0, window.innerWidth, window.innerHeight);
    const top = Math.max(content.top, port.top + 12);
    const right = Math.max(12, window.innerWidth - content.right + 12);
    panel.style.top = `${top}px`;
    panel.style.right = `${right}px`;
    if (!searchRow) return;
    const reserved = Math.ceil(
        searchRow.getBoundingClientRect().bottom - panel.getBoundingClientRect().top,
    );
    if (prose.style.paddingTop !== `${reserved}px`) {
        prose.style.paddingTop = `${reserved}px`;
    }
}

export function observeFindPanelPosition(
    prose: HTMLElement,
    getPanel: () => HTMLElement | null,
    getSearchRow: () => HTMLElement | null,
) {
    const scroller = prose.closest(".overflow-auto");
    const update = () => {
        const panel = getPanel();
        if (!panel) return;
        placeFindPanel(panel, getSearchRow(), prose, scroller);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(prose);
    if (scroller instanceof HTMLElement) {
        observer.observe(scroller);
        scroller.addEventListener("scroll", update, { passive: true });
    }
    window.addEventListener("resize", update);
    return () => {
        prose.style.paddingTop = "";
        observer.disconnect();
        if (scroller instanceof HTMLElement) {
            scroller.removeEventListener("scroll", update);
        }
        window.removeEventListener("resize", update);
    };
}
