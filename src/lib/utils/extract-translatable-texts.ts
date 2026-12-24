import type { JSONContent } from "@tiptap/react";
import { deepClone } from "./objects";

const SKIP_NODE_TYPES = new Set(["codeBlock", "code"]);
const SKIP_MARK_TYPES = new Set(["code"]);
const TRANSLATABLE_ATTRS = ["alt", "title"] as const;

export type TranslatableSegment =
    | { kind: "text"; text: string; node: JSONContent }
    | { kind: "attr"; text: string; node: JSONContent; attr: typeof TRANSLATABLE_ATTRS[number] };

export type ExtractedTranslatableTexts = {
    jsonBody: JSONContent;
    texts: string[];
    segments: TranslatableSegment[];
};

function hasSkippedMark(marks: JSONContent["marks"]) {
    return Boolean(marks?.some((mark) => SKIP_MARK_TYPES.has(mark.type)));
}

function collectSegments(node: JSONContent, segments: TranslatableSegment[]) {
    if (node.type && SKIP_NODE_TYPES.has(node.type)) return;

    if (typeof node.text === "string" && node.text.trim() && !hasSkippedMark(node.marks)) {
        segments.push({ kind: "text", text: node.text, node });
    }

    if (node.attrs) {
        for (const attr of TRANSLATABLE_ATTRS) {
            const value = node.attrs[attr];
            if (typeof value === "string" && value.trim()) {
                segments.push({ kind: "attr", text: value, node, attr });
            }
        }
    }

    node.content?.forEach((child) => collectSegments(child, segments));
}

function asJSONContent(jsonBody: unknown): JSONContent {
    if (typeof jsonBody === "object" && jsonBody !== null && !Array.isArray(jsonBody)) {
        return jsonBody as JSONContent;
    }
    return {};
}

/** @description 从 TipTap JSON 抽出待译文本；代码、链接地址、图片地址保持原样 */
export function extractTranslatableTexts(jsonBody: unknown): ExtractedTranslatableTexts {
    const root = deepClone(asJSONContent(jsonBody));
    const segments: TranslatableSegment[] = [];
    collectSegments(root, segments);
    return {
        jsonBody: root,
        texts: segments.map((segment) => segment.text),
        segments,
    };
}

/** @description 按抽出顺序把译文写回 TipTap JSON */
export function applyTranslatedTexts(
    extracted: ExtractedTranslatableTexts,
    translatedTexts: string[],
) {
    if (translatedTexts.length !== extracted.segments.length) {
        throw new Error("译文数量与待译文本不一致");
    }

    extracted.segments.forEach((segment, index) => {
        const translated = translatedTexts[index]!;
        if (segment.kind === "text") {
            segment.node.text = translated;
            return;
        }
        segment.node.attrs = {
            ...segment.node.attrs,
            [segment.attr]: translated,
        };
    });

    return extracted.jsonBody;
}
