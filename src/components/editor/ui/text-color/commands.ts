import type { Editor } from "@tiptap/react";

function panelRange(editor: Editor) {
    if (editor.storage.textColor?.open) {
        const { from, to } = editor.storage.textColor;
        return { from, to, empty: from === to };
    }
    const { from, to, empty } = editor.state.selection;
    return { from, to, empty };
}

function rangeColor(editor: Editor, markName: "textStyle" | "highlight") {
    const { from, to, empty } = panelRange(editor);
    if (empty) {
        return (editor.getAttributes(markName).color as string | null | undefined) || null;
    }

    let current: string | null | undefined;
    let mixed = false;
    editor.state.doc.nodesBetween(from, to, (node) => {
        if (mixed || !node.isText) return;
        const mark = node.marks.find((item) => item.type.name === markName);
        const color = (mark?.attrs.color as string | undefined) ?? null;
        if (current === undefined) current = color;
        else if (current !== color) mixed = true;
    });
    if (mixed) return undefined;
    return current ?? null;
}

function editSelection(editor: Editor) {
    const { from, to } = panelRange(editor);
    return editor.chain().setTextSelection({ from, to });
}

export function currentTextColor(editor: Editor) {
    return rangeColor(editor, "textStyle");
}

export function currentHighlightColor(editor: Editor) {
    return rangeColor(editor, "highlight");
}

export function applyTextColor(editor: Editor, color: string) {
    const chain = editSelection(editor);
    if (currentTextColor(editor) === color) chain.unsetColor().run();
    else chain.setColor(color).run();
}

export function clearTextColor(editor: Editor) {
    editSelection(editor).unsetColor().run();
}

export function applyHighlightColor(editor: Editor, color: string) {
    const chain = editSelection(editor);
    if (currentHighlightColor(editor) === color) chain.unsetHighlight().run();
    else chain.setHighlight({ color }).run();
}

export function clearHighlightColor(editor: Editor) {
    editSelection(editor).unsetHighlight().run();
}

export function closeColorPanel(editor: Editor) {
    editor.commands.closeColorPanel();
}
