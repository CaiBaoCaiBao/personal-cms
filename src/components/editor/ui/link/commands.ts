import type { Editor } from "@tiptap/react";
import { displayHref, normalizeHref } from "./href";

function panelRange(editor: Editor) {
    if (editor.storage.link.open) {
        const { from, to } = editor.storage.link;
        return { from, to, empty: from === to };
    }
    const { from, to, empty } = editor.state.selection;
    return { from, to, empty };
}

function marksAt(editor: Editor, from: number) {
    const $pos = editor.state.doc.resolve(from);
    const stored = editor.state.storedMarks;
    return stored ?? $pos.marks();
}

export function applyLink(editor: Editor, rawUrl: string): string | null {
    const href = normalizeHref(rawUrl);
    if (!href) return "请输入链接";
    if (!editor.can().setLink({ href })) return "链接格式无效";

    const { from, to, empty } = panelRange(editor);
    const chain = editor.chain().setTextSelection({ from, to });
    let ok: boolean;

    if (empty && !editor.isActive("link")) {
        const existing = marksAt(editor, from).map((mark) => ({
            type: mark.type.name,
            attrs: mark.attrs,
        }));
        ok = chain
            .insertContent({
                type: "text",
                text: displayHref(href),
                marks: [...existing, { type: "link", attrs: { href } }],
            })
            .closeLinkPanel()
            .run();
    } else {
        if (empty) chain.extendMarkRange("link");
        ok = chain.setLink({ href }).closeLinkPanel().run();
    }

    if (!ok) {
        editor.commands.closeLinkPanel();
        return "无法应用链接";
    }

    return null;
}

export function removeLink(editor: Editor) {
    const { from, to, empty } = panelRange(editor);
    const chain = editor.chain().setTextSelection({ from, to });
    if (empty) chain.extendMarkRange("link");
    chain.unsetLink().closeLinkPanel().run();
}

export function closeLinkPanel(editor: Editor) {
    editor.commands.closeLinkPanel();
}

export function currentLinkHref(editor: Editor) {
    const { from } = panelRange(editor);
    const mark = editor.state.doc.resolve(from).marks().find((item) => item.type.name === "link");
    return (mark?.attrs.href as string | undefined)
        ?? (editor.getAttributes("link").href as string | undefined)
        ?? "";
}

export function isPointerInsideLinkUi(target: EventTarget | null, editor: Editor) {
    if (!(target instanceof Element)) return false;
    if (target.closest("[data-slot=editor-link-panel]")) return true;
    if (target.closest("a") && editor.view.dom.contains(target)) return true;
    return false;
}
