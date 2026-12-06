"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTiptap } from "@tiptap/react";
import { useFindAndReplace } from "./use-find-and-replace";
import { observeFindPanelPosition } from "./position";
import type { FindAndReplaceControlsProps } from "./types";

export function useFindPanel({
    visible = false,
    focusRequest = 0,
    onVisibleChange,
}: FindAndReplaceControlsProps) {
    const { editor } = useTiptap();
    const [replaceOpen, setReplaceOpen] = useState(false);
    const searchRef = useRef<HTMLInputElement>(null);
    const searchRowRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const state = useFindAndReplace(editor);

    const closePanel = useCallback(() => {
        if (!editor) return;
        onVisibleChange?.(false);
        editor.commands.clearSearch();
        requestAnimationFrame(() => {
            editor.commands.focus();
        });
    }, [editor, onVisibleChange]);

    useEffect(() => {
        if (!visible) return;
        const frame = requestAnimationFrame(() => {
            searchRef.current?.focus();
            searchRef.current?.select();
        });
        return () => cancelAnimationFrame(frame);
    }, [visible, focusRequest]);

    useEffect(() => {
        if (!visible || !editor || state?.currentIndex == null) return;
        const frame = requestAnimationFrame(() => {
            const current = editor.view.dom.querySelector(".find-and-replace-result-current");
            if (!(current instanceof HTMLElement)) return;
            current.scrollIntoView({ block: "nearest", inline: "nearest" });
        });
        return () => cancelAnimationFrame(frame);
    }, [visible, editor, state?.currentIndex, state?.currentFrom, state?.currentTo]);

    useLayoutEffect(() => {
        if (!visible || !editor || editor.isDestroyed) return;
        return observeFindPanelPosition(
            editor.view.dom,
            () => panelRef.current,
            () => searchRowRef.current,
        );
    }, [visible, editor]);

    useEffect(() => {
        if (!visible || !editor) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f") {
                if (!editor.isFocused) return;
                event.preventDefault();
                searchRef.current?.focus();
                searchRef.current?.select();
                return;
            }
            if (event.key !== "Escape") return;
            event.preventDefault();
            closePanel();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [visible, editor, closePanel]);

    return {
        editor,
        state,
        visible,
        replaceOpen,
        setReplaceOpen,
        searchRef,
        searchRowRef,
        panelRef,
        closePanel,
    };
}
