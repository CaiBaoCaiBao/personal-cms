"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useEditorState, useTiptap, type Editor } from "@tiptap/react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function normalizeHref(raw: string) {
    const href = raw.trim();
    if (!href) return "";
    if (/^(https?:\/\/|mailto:|tel:)/i.test(href)) return href;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(href)) return `mailto:${href}`;
    return `https://${href}`;
}

function selectionCoords(editor: Editor) {
    const { from, to } = editor.state.selection;
    const start = editor.view.coordsAtPos(from);
    const end = editor.view.coordsAtPos(to);
    return {
        top: Math.min(start.top, end.top),
        bottom: Math.max(start.bottom, end.bottom),
        left: Math.min(start.left, end.left),
    };
}

function LinkForm({
    url,
    error,
    isLink,
    openHref,
    onUrlChange,
    onClose,
    onApply,
    onRemove,
}: {
    url: string;
    error: string | null;
    isLink: boolean;
    openHref?: string;
    onUrlChange: (value: string) => void;
    onClose: () => void;
    onApply: () => void;
    onRemove: () => void;
}) {
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const node = inputRef.current;
        if (!node) return;
        node.focus();
        node.select();
    }, []);

    return (
        <form
            data-slot="editor-link-panel"
            className="flex flex-col gap-2 p-2"
            onSubmit={(event) => {
                event.preventDefault();
                onApply();
            }}
            onKeyDown={(event) => {
                if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    onClose();
                }
            }}
        >
            <Input
                ref={inputRef}
                autoFocus
                value={url}
                placeholder="https://"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "link-panel-error" : undefined}
                onChange={(event) => onUrlChange(event.target.value)}
            />
            {error ? (
                <p id="link-panel-error" className="text-xs text-destructive">
                    {error}
                </p>
            ) : null}
            <div className="flex flex-wrap justify-end gap-2">
                {isLink && (
                    <>
                        {openHref ? (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => window.open(openHref, "_blank", "noopener,noreferrer")}
                            >
                                打开
                            </Button>
                        ) : null}
                        <Button type="button" variant="outline" onClick={onRemove}>
                            移除
                        </Button>
                    </>
                )}
                <Button type="submit">应用</Button>
            </div>
        </form>
    );
}

export function LinkPanel() {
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
    const [coords, setCoords] = useState({ top: 0, left: 0, placeAbove: false });

    const close = useCallback(() => {
        editor.commands.closeLinkPanel();
    }, [editor]);

    const updateCoords = useCallback(() => {
        const box = selectionCoords(editor);
        const panelWidth = 288;
        const left = Math.max(8, Math.min(box.left, window.innerWidth - panelWidth - 8));
        const placeAbove = box.bottom + 180 > window.innerHeight;
        setCoords({
            top: placeAbove ? box.top - 8 : box.bottom + 8,
            left,
            placeAbove,
        });
    }, [editor]);

    useLayoutEffect(() => {
        if (!open) {
            setError(null);
            return;
        }
        setUrl(editor.getAttributes("link").href ?? "");
        setError(null);
        updateCoords();
    }, [open, editor, updateCoords]);

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (event: PointerEvent) => {
            const target = event.target;
            if (!(target instanceof Node)) return;
            if (target instanceof Element && target.closest("[data-slot=editor-link-panel]")) return;
            if (target instanceof Element && target.closest("a") && editor.view.dom.contains(target)) return;
            close();
        };

        const onSelection = () => {
            setUrl(editor.getAttributes("link").href ?? "");
            updateCoords();
        };

        document.addEventListener("pointerdown", onPointerDown, true);
        window.addEventListener("resize", updateCoords);
        window.addEventListener("scroll", updateCoords, true);
        editor.on("selectionUpdate", onSelection);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown, true);
            window.removeEventListener("resize", updateCoords);
            window.removeEventListener("scroll", updateCoords, true);
            editor.off("selectionUpdate", onSelection);
        };
    }, [open, editor, close, updateCoords]);

    const apply = () => {
        const href = normalizeHref(url);
        if (!href) {
            setError("请输入链接");
            return;
        }
        if (!editor.can().setLink({ href })) {
            setError("链接格式无效");
            return;
        }

        const { empty } = editor.state.selection;
        const chain = editor.chain();
        let ok: boolean;
        if (empty && !editor.isActive("link")) {
            ok = chain.insertContent({
                type: "text",
                text: href.replace(/^https?:\/\//i, ""),
                marks: [{ type: "link", attrs: { href } }],
            }).closeLinkPanel().run();
        } else {
            if (empty) chain.extendMarkRange("link");
            ok = chain.setLink({ href }).closeLinkPanel().run();
        }

        if (!ok) {
            editor.commands.closeLinkPanel();
            setError("无法应用链接");
        }
    };

    const remove = () => {
        const chain = editor.chain();
        if (editor.state.selection.empty) chain.extendMarkRange("link");
        chain.unsetLink().closeLinkPanel().run();
    };

    const openHref = editor.getAttributes("link").href as string | undefined;

    const form = (
        <LinkForm
            url={url}
            error={error}
            isLink={isLink}
            openHref={openHref}
            onUrlChange={(value) => {
                setUrl(value);
                if (error) setError(null);
            }}
            onClose={close}
            onApply={apply}
            onRemove={remove}
        />
    );

    if (isMobile) {
        return (
            <Drawer showSwipeHandle open={open} onOpenChange={(next) => !next && close()}>
                <DrawerContent>{open ? form : null}</DrawerContent>
            </Drawer>
        );
    }

    if (!open || typeof document === "undefined") return null;

    return createPortal(
        <div
            className="fixed z-50 w-72 rounded-md border bg-popover text-popover-foreground shadow-lg"
            style={{
                top: coords.top,
                left: coords.left,
                transform: coords.placeAbove ? "translateY(-100%)" : undefined,
            }}
            onMouseDown={(event) => {
                if (event.target instanceof HTMLInputElement) return;
                event.preventDefault();
            }}
        >
            {form}
        </div>,
        document.body,
    );
}
