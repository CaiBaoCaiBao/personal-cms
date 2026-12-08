"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Plus, X } from "lucide-react";
import { NodeViewContent, NodeViewWrapper, useEditorState, type NodeViewProps } from "@tiptap/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { ScrollBar } from "@/components/ui/scroll-area";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CODE_TAB_LANGUAGES, CODE_TABS_ACTIVE_KEY } from "../constant";
import {
    applyAddCodeTab,
    applyCodeTabAttrs,
    applyRemoveCodeTab,
    textSelectionInCodeTab,
} from "../node/code-tabs-edit";

function scrollTabIntoViewport(viewport: HTMLElement, tab: HTMLElement) {
    const tabRect = tab.getBoundingClientRect();
    const viewRect = viewport.getBoundingClientRect();
    const pad = 8;
    if (tabRect.right > viewRect.right) {
        viewport.scrollLeft += tabRect.right - viewRect.right + pad;
    } else if (tabRect.left < viewRect.left) {
        viewport.scrollLeft -= viewRect.left - tabRect.left + pad;
    }
}

export function CodeTabsView({ node, editor, getPos }: NodeViewProps) {
    const active = useEditorState({
        editor,
        selector: ({ editor: current }) => {
            const pos = getPos();
            if (typeof pos !== "number") return 0;
            return CODE_TABS_ACTIVE_KEY.getState(current.state)?.get(pos) ?? 0;
        },
    });
    const [draft, setDraft] = useState<{ index: number; value: string } | null>(null);
    const [copied, setCopied] = useState(false);
    const viewportRef = useRef<HTMLDivElement>(null);
    const pendingScrollRef = useRef(false);

    const tabs: { index: number; label: string; language: string }[] = [];
    node.forEach((child, _offset, index) => {
        tabs.push({
            index,
            label: String(child.attrs.label ?? "Code"),
            language: String(child.attrs.language ?? "plaintext"),
        });
    });
    const safeActive = tabs[active] ? active : 0;
    const current = tabs[safeActive];
    const languageItems = [
        ...(current && !CODE_TAB_LANGUAGES.some((item) => item.id === current.language)
            ? [{ value: current.language, label: current.language }]
            : []),
        ...CODE_TAB_LANGUAGES.map((item) => ({ value: item.id, label: item.label })),
    ];

    useEffect(() => {
        if (!pendingScrollRef.current) return;
        pendingScrollRef.current = false;
        const viewport = viewportRef.current;
        if (!viewport) return;
        const tab = viewport.querySelector<HTMLElement>('[data-slot="tabs-trigger"][data-active]');
        if (!tab) return;
        scrollTabIntoViewport(viewport, tab);
    }, [safeActive, tabs.length]);

    function selectTab(index: number) {
        const pos = getPos();
        if (typeof pos !== "number") return;
        const tr = editor.state.tr.setMeta(CODE_TABS_ACTIVE_KEY, { pos, index });
        const sel = textSelectionInCodeTab(tr.doc, pos, index);
        if (!sel) return;
        tr.setSelection(sel);
        pendingScrollRef.current = true;
        editor.view.dispatch(tr);
        editor.view.focus();
    }

    function patchTab(index: number, attrs: { label?: string; language?: string }) {
        const pos = getPos();
        if (typeof pos !== "number") return;
        const tr = editor.state.tr;
        const parent = tr.doc.nodeAt(pos);
        if (!parent || parent.type.name !== "codeTabs") return;
        applyCodeTabAttrs(tr, pos, parent, index, attrs);
        editor.view.dispatch(tr);
    }

    function commitDraft() {
        if (!draft) return;
        const value = draft.value.trim() || "Code";
        const currentLabel = node.child(draft.index)?.attrs.label;
        if (value !== currentLabel) patchTab(draft.index, { label: value });
        setDraft(null);
    }

    function addTab() {
        const pos = getPos();
        if (typeof pos !== "number") return;
        const tr = editor.state.tr;
        const parent = tr.doc.nodeAt(pos);
        if (!parent || parent.type.name !== "codeTabs") return;
        applyAddCodeTab(tr, pos, parent);
        pendingScrollRef.current = true;
        editor.view.dispatch(tr);
        editor.view.focus();
    }

    function removeTab() {
        const pos = getPos();
        if (typeof pos !== "number") return;
        const tr = editor.state.tr;
        const parent = tr.doc.nodeAt(pos);
        if (!parent || parent.type.name !== "codeTabs") return;
        if (!applyRemoveCodeTab(tr, pos, parent, safeActive)) return;
        pendingScrollRef.current = true;
        editor.view.dispatch(tr);
        editor.view.focus();
    }

    async function copyActive() {
        const text = node.child(safeActive)?.textContent ?? "";
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
    }

    return (
        <NodeViewWrapper className="code-tabs" data-type="code-tabs">
            <div contentEditable={false} data-not-typeset="" className="code-tabs-bar">
                <ScrollAreaPrimitive.Root className="relative min-w-0 flex-1 overflow-hidden whitespace-nowrap">
                    <ScrollAreaPrimitive.Viewport ref={viewportRef} className="size-full">
                        <ScrollAreaPrimitive.Content>
                            <Tabs
                                className="w-max"
                                value={safeActive}
                                onValueChange={(value) => {
                                    if (typeof value === "number") selectTab(value);
                                }}
                            >
                                <TabsList className="h-7 w-max flex-nowrap bg-transparent p-0">
                                    {tabs.map((tab) => (
                                        <span key={tab.index} className="inline-flex shrink-0">
                                            <TabsTrigger
                                                value={tab.index}
                                                className={draft?.index === tab.index ? "hidden" : "h-6 max-w-40 flex-none px-2 text-xs"}
                                                onMouseDown={(event) => event.preventDefault()}
                                                onDoubleClick={() => {
                                                    if (!editor.isEditable) return;
                                                    setDraft({ index: tab.index, value: tab.label });
                                                }}
                                            >
                                                <span className="truncate">{tab.label}</span>
                                            </TabsTrigger>
                                            {draft?.index === tab.index ? (
                                                <Input
                                                    autoFocus
                                                    aria-label="Tab label"
                                                    value={draft.value}
                                                    className="h-6 w-28 px-1.5 text-xs"
                                                    onChange={(event) => setDraft({ index: tab.index, value: event.target.value })}
                                                    onBlur={commitDraft}
                                                    onKeyDown={(event) => {
                                                        event.stopPropagation();
                                                        if (event.key === "Enter") {
                                                            event.preventDefault();
                                                            commitDraft();
                                                        }
                                                        if (event.key === "Escape") {
                                                            event.preventDefault();
                                                            setDraft(null);
                                                        }
                                                    }}
                                                />
                                            ) : null}
                                        </span>
                                    ))}
                                    {editor.isEditable ? (
                                        <Button
                                            type="button"
                                            size="icon-xs"
                                            variant="ghost"
                                            aria-label="Add tab"
                                            className="shrink-0"
                                            onMouseDown={(event) => event.preventDefault()}
                                            onClick={addTab}
                                        >
                                            <Plus />
                                        </Button>
                                    ) : null}
                                </TabsList>
                            </Tabs>
                        </ScrollAreaPrimitive.Content>
                    </ScrollAreaPrimitive.Viewport>
                    <ScrollBar orientation="horizontal" />
                </ScrollAreaPrimitive.Root>
                <div className="flex shrink-0 items-center gap-1">
                    <Select
                        items={languageItems}
                        modal={false}
                        disabled={!editor.isEditable}
                        value={current?.language ?? "plaintext"}
                        onValueChange={(value) => {
                            if (!value) return;
                            patchTab(safeActive, { language: value });
                        }}
                    >
                        <SelectTrigger size="sm" aria-label="Language" className="h-6 gap-1 px-1.5 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent align="end">
                            {languageItems.map((item) => (
                                <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label="Copy code"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={copyActive}
                    >
                        {copied ? <Check /> : <Copy />}
                    </Button>
                    {editor.isEditable ? (
                        <Button
                            type="button"
                            size="icon-xs"
                            variant="ghost"
                            aria-label="Remove tab"
                            disabled={tabs.length <= 1}
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={removeTab}
                        >
                            <X />
                        </Button>
                    ) : null}
                </div>
            </div>
            <NodeViewContent className="code-tabs-panels" />
        </NodeViewWrapper>
    );
}
