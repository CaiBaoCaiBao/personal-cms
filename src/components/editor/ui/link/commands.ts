import type { Editor } from "@tiptap/react";
import { displayHref, normalizeHref } from "./href";

export function applyLink(editor: Editor, rawUrl: string): string | null {
    const href = normalizeHref(rawUrl);
    if (!href) return "请输入链接";
    if (!editor.can().setLink({ href })) return "链接格式无效";

    const { empty } = editor.state.selection;
    const chain = editor.chain();
    let ok: boolean;

    if (empty && !editor.isActive("link")) {
        ok = chain
            .insertContent({
                type: "text",
                text: displayHref(href),
                marks: [{ type: "link", attrs: { href } }],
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
    const chain = editor.chain();
    if (editor.state.selection.empty) chain.extendMarkRange("link");
    chain.unsetLink().closeLinkPanel().run();
}

export function closeLinkPanel(editor: Editor) {
    editor.commands.closeLinkPanel();
}

export function currentLinkHref(editor: Editor) {
    return (editor.getAttributes("link").href as string | undefined) ?? "";
}

export function isPointerInsideLinkUi(target: EventTarget | null, editor: Editor) {
    if (!(target instanceof Element)) return false;
    if (target.closest("[data-slot=editor-link-panel]")) return true;
    if (target.closest("a") && editor.view.dom.contains(target)) return true;
    return false;
}
