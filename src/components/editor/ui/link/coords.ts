import type { Editor } from "@tiptap/react";

export const LINK_PANEL_WIDTH = 288;
const VIEWPORT_GAP = 8;
const PANEL_HEIGHT_GUESS = 180;

export type LinkPanelCoords = {
    top: number;
    left: number;
    placeAbove: boolean;
};

function selectionBox(editor: Editor) {
    const { from, to } = editor.state.selection;
    const start = editor.view.coordsAtPos(from);
    const end = editor.view.coordsAtPos(to);
    return {
        top: Math.min(start.top, end.top),
        bottom: Math.max(start.bottom, end.bottom),
        left: Math.min(start.left, end.left),
    };
}

export function linkPanelCoords(editor: Editor): LinkPanelCoords {
    const box = selectionBox(editor);
    const left = Math.max(
        VIEWPORT_GAP,
        Math.min(box.left, window.innerWidth - LINK_PANEL_WIDTH - VIEWPORT_GAP),
    );
    const placeAbove = box.bottom + PANEL_HEIGHT_GUESS > window.innerHeight;
    return {
        top: placeAbove ? box.top - VIEWPORT_GAP : box.bottom + VIEWPORT_GAP,
        left,
        placeAbove,
    };
}
