import type { Editor } from "@tiptap/react";

function selectionBox(editor: Editor) {
    const stored = editor.storage.textColor;
    const sel = editor.state.selection;
    const useStored = stored.open && stored.to > stored.from;
    const from = useStored ? stored.from : sel.from;
    const to = useStored ? stored.to : sel.to;
    const start = editor.view.coordsAtPos(from);
    const end = editor.view.coordsAtPos(Math.max(to, from));
    return {
        top: Math.min(start.top, end.top),
        bottom: Math.max(start.bottom, end.bottom),
        left: Math.min(start.left, end.left),
        right: Math.max(start.right, end.right),
    };
}

export type ColorPanelAnchor = {
    getBoundingClientRect: () => DOMRect;
};

export function colorPanelAnchor(editor: Editor): ColorPanelAnchor {
    return {
        getBoundingClientRect: () => {
            try {
                const box = selectionBox(editor);
                return DOMRect.fromRect({
                    x: box.left,
                    y: box.top,
                    width: Math.max(box.right - box.left, 1),
                    height: Math.max(box.bottom - box.top, 1),
                });
            } catch {
                return editor.view.dom.getBoundingClientRect();
            }
        },
    };
}
