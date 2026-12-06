"use client";

import { useCallback, useLayoutEffect, useMemo, useState } from "react";
import { useEditorState, useTiptap } from "@tiptap/react";
import { useIsMobile } from "@/hooks/use-mobile";
import {
    applyLink,
    closeLinkPanel,
    currentLinkHref,
    removeLink,
} from "./commands";
import { linkPanelAnchor } from "./coords";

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
    const anchor = useMemo(() => linkPanelAnchor(editor), [editor]);

    const close = useCallback(() => {
        closeLinkPanel(editor);
    }, [editor]);

    useLayoutEffect(() => {
        if (!open) {
            setError(null);
            return;
        }
        setError(null);
        setUrl(currentLinkHref(editor));
    }, [open, editor]);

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
        anchor,
        openHref: currentLinkHref(editor) || undefined,
        close,
        apply,
        remove,
        onUrlChange,
    };
}
