export const DESCRIPTION_EXCERPT_MAX = 150;

/** 从编辑器 HTML 抽纯文本摘要 */
export function excerptFromHtml(
    html: string,
    max = DESCRIPTION_EXCERPT_MAX,
): string {
    if (!html) return "";
    const text =
        typeof document !== "undefined"
            ? (() => {
                  const el = document.createElement("div");
                  el.innerHTML = html;
                  return el.textContent ?? "";
              })()
            : html.replace(/<[^>]+>/g, " ");
    const normalized = text.replace(/\s+/g, " ").trim();
    if (!normalized) return "";
    if (normalized.length <= max) return normalized;
    return normalized.slice(0, max).trim();
}
