export function scrollToHeading(id: string) {
    const heading = document.querySelector<HTMLElement>(
        `[data-toc-id="${CSS.escape(id)}"]`,
    );
    if (!heading) return;
    heading.scrollIntoView({ behavior: "smooth", block: "start" });
}
