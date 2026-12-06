"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { useEditorState, useTiptap } from "@tiptap/react";
import { useIsMobile } from "@/hooks/use-mobile";
import {
    applyLink,
    closeLinkPanel,
    currentLinkHref,
    isPointerInsideLinkUi,
    removeLink,
} from "./commands";
import { linkPanelCoords, type LinkPanelCoords } from "./coords";

export function useLinkPanel() {
    const { editor } = useTiptap();
    const isMobile = useIsMobile();
    const open = useEditorState({
        editor,
        selector: ({ editor: current }) => current.storage.link.open,
    });
    const isLink = useEditorState({
        editor,
        selector: ({ editor: current }) => current.isActive("link"),
    });
    const [url, setUrl] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [coords, setCoords] = useState<LinkPanelCoords>({
        top: 0,
        left: 0,
        placeAbove: false,
    });

    const close = useCallback(() => {
        closeLinkPanel(editor);
    }, [editor]);

    const updateCoords = useCallback(() => {
        setCoords(linkPanelCoords(editor));
    }, [editor]);

    const syncFromSelection = useCallback(() => {
        setUrl(currentLinkHref(editor));
        updateCoords();
    }, [editor, updateCoords]);

    useLayoutEffect(() => {
        if (!open) {
            setError(null);
            return;
        }
        setError(null);
        syncFromSelection();
    }, [open, syncFromSelection]);

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (event: PointerEvent) => {
            if (!(event.target instanceof Node)) return;
            if (isPointerInsideLinkUi(event.target, editor)) return;
            close();
        };

        document.addEventListener("pointerdown", onPointerDown, true);
        window.addEventListener("resize", updateCoords);
        window.addEventListener("scroll", updateCoords, true);
        editor.on("selectionUpdate", syncFromSelection);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown, true);
            window.removeEventListener("resize", updateCoords);
            window.removeEventListener("scroll", updateCoords, true);
            editor.off("selectionUpdate", syncFromSelection);
        };
    }, [open, editor, close, updateCoords, syncFromSelection]);

    const apply = () => {
        const nextError = applyLink(editor, url);
        if (nextError) setError(nextError);
    };

    const remove = () => {
        removeLink(editor);
    };

    const onUrlChange = (value: string) => {
        setUrl(value);
        if (error) setError(null);
    };

    return {
        open,
        isLink,
        isMobile,
        url,
        error,
        coords,
        openHref: currentLinkHref(editor) || undefined,
        close,
        apply,
        remove,
        onUrlChange,
    };
}
