import type { JSONContent } from "@tiptap/react";

const DESCRIPTION_FALLBACK_LIMIT = 300;

function collectText(node: JSONContent | undefined): string {
    if (!node) return "";
    if (node.type === "hardBreak") return " ";
    if (typeof node.text === "string") return node.text;
    if (!node.content?.length) return "";
    return node.content.map(collectText).join("");
}

/**
 * 取正文中第一段可见文字。
 * 空段落、分割线等没有文字的节点会被跳过，避免 description 落到空串。
 */
export function excerptFromJsonBody(
    json: JSONContent,
    limit = DESCRIPTION_FALLBACK_LIMIT,
) {
    for (const block of json.content ?? []) {
        const text = collectText(block).replace(/\s+/g, " ").trim();
        if (!text) continue;
        return text.slice(0, limit);
    }
    return "";
}
