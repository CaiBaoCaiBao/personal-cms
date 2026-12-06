export function normalizeHref(raw: string) {
    const href = raw.trim();
    if (!href) return "";
    if (/^(https?:\/\/|mailto:|tel:)/i.test(href)) return href;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(href)) return `mailto:${href}`;
    return `https://${href}`;
}

export function displayHref(href: string) {
    return href.replace(/^https?:\/\//i, "");
}
