import "server-only";
import { generateHTML } from "@tiptap/html/server";
import { Image } from "@tiptap/extension-image";
import StarterKit from "@tiptap/starter-kit";
import type { JSONContent } from "@tiptap/core";

const EXTENSIONS = [StarterKit, Image];

/** @description 用 TipTap 把 jsonBody 转成 htmlBody */
export function generateHtmlBody(jsonBody: JSONContent) {
    if (jsonBody.type !== "doc") return "";
    return generateHTML(jsonBody, EXTENSIONS);
}
