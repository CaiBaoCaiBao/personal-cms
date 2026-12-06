"use client";

import { useCallback, useMemo } from "react";
import { useEditorState, useTiptap } from "@tiptap/react";
import { useIsMobile } from "@/hooks/use-mobile";
import {
    applyHighlightColor,
    applyTextColor,
    clearHighlightColor,
    clearTextColor,
    closeColorPanel,
    currentHighlightColor,
    currentTextColor,
} from "./commands";
import { colorPanelAnchor } from "./coords";

export function useColorPanel() {
    const { editor } = useTiptap();
    const isMobile = useIsMobile();
    const open = useEditorState({
        editor,
        selector: ({ editor: current }) => Boolean(current.storage.textColor?.open),
    });
    const textColor = useEditorState({
        editor,
        selector: ({ editor: current }) => currentTextColor(current),
    });
    const highlightColor = useEditorState({
        editor,
        selector: ({ editor: current }) => currentHighlightColor(current),
    });
    const anchor = useMemo(() => colorPanelAnchor(editor), [editor]);
    const close = useCallback(() => {
        closeColorPanel(editor);
    }, [editor]);

    return {
        open,
        isMobile,
        textColor,
        highlightColor,
        anchor,
        close,
        onTextColor: (color: string) => applyTextColor(editor, color),
        onHighlightColor: (color: string) => applyHighlightColor(editor, color),
        onClearText: () => clearTextColor(editor),
        onClearHighlight: () => clearHighlightColor(editor),
    };
}
