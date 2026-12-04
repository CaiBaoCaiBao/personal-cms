"use client";

import { useFindAndReplace } from "@/hooks/use-find-and-replace";
import { useTiptap } from "@tiptap/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import {
    InputGroup,
    InputGroupInput,
    InputGroupAddon,
    InputGroupButton,
    InputGroupText,
} from "@/components/ui/input-group";
import {
    ArrowRightIcon,
    CaseSensitiveIcon,
    WholeWordIcon,
    ReplaceIcon,
    ChevronUpIcon,
    ChevronDownIcon,
    XIcon,
} from "lucide-react";
import { cn } from "@/lib";

type Props = {
    /** 整块查找/替换面板是否显示 */
    visible?: boolean;
    /** 每次 Ctrl+F 递增，用来重新聚焦搜索框 */
    focusRequest?: number;
    onVisibleChange?: (visible: boolean) => void;
};

export function FindAndReplaceControls({
    visible = false,
    focusRequest = 0,
    onVisibleChange,
}: Props) {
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
        const prose = editor.view.dom;
        const scroller = prose.closest(".overflow-auto");
        const update = () => {
            const panel = panelRef.current;
            if (!panel) return;
            const content = prose.getBoundingClientRect();
            const port = scroller instanceof HTMLElement
                ? scroller.getBoundingClientRect()
                : new DOMRect(0, 0, window.innerWidth, window.innerHeight);
            const top = Math.max(content.top, port.top + 12);
            const right = Math.max(12, window.innerWidth - content.right + 12);
            panel.style.top = `${top}px`;
            panel.style.right = `${right}px`;
            const searchRow = searchRowRef.current;
            if (!searchRow) return;
            const reserved = Math.ceil(
                searchRow.getBoundingClientRect().bottom - panel.getBoundingClientRect().top
            );
            if (prose.style.paddingTop !== `${reserved}px`) {
                prose.style.paddingTop = `${reserved}px`;
            }
        };
        update();
        const observer = new ResizeObserver(update);
        observer.observe(prose);
        if (scroller instanceof HTMLElement) {
            observer.observe(scroller);
            scroller.addEventListener("scroll", update, { passive: true });
        }
        window.addEventListener("resize", update);
        return () => {
            prose.style.paddingTop = "";
            observer.disconnect();
            if (scroller instanceof HTMLElement) {
                scroller.removeEventListener("scroll", update);
            }
            window.removeEventListener("resize", update);
        };
    }, [visible, editor]);

    useEffect(() => {
        if (!visible || !editor) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
                if (!editor.isFocused) return;
                e.preventDefault();
                searchRef.current?.focus();
                searchRef.current?.select();
                return;
            }
            if (e.key !== "Escape") return;
            e.preventDefault();
            closePanel();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [visible, editor, closePanel]);

    if (!visible || !editor || !state) return null;

    return (
        <div
            ref={panelRef}
            data-not-typeset
            className="find-and-replace fixed z-20 flex w-[min(26rem,calc(100%-1.5rem))] items-start gap-1 rounded-lg border bg-background p-1.5 shadow-md"
        >
                <Button
                    className="mt-0.5 shrink-0"
                    onClick={() => setReplaceOpen((current) => !current)}
                    size="icon-sm"
                    variant="ghost"
                    aria-expanded={replaceOpen}
                    aria-label="Toggle replace"
                >
                    <ArrowRightIcon
                        className={cn("transition-transform", replaceOpen ? "rotate-90" : "")}
                    />
                </Button>
                <div className="min-w-0 flex-1 space-y-2">
                    <InputGroup ref={searchRowRef}>
                        <InputGroupInput
                            ref={searchRef}
                            aria-label="Search"
                            placeholder="Search"
                            value={state.searchTerm}
                            onChange={(e) =>
                                editor.commands.setSearchTerm(e.currentTarget.value)
                            }
                            onKeyDown={(e) => {
                                if (e.key !== "Enter") return;
                                e.preventDefault();
                                if (e.shiftKey) editor.commands.goToPreviousResult();
                                else editor.commands.goToNextResult();
                            }}
                        />
                        <InputGroupAddon align="inline-end">
                            <InputGroupText>{state.resultLabel}</InputGroupText>
                            <InputGroupButton
                                size="icon-sm"
                                variant={state.caseSensitive ? "secondary" : "ghost"}
                                aria-pressed={state.caseSensitive}
                                data-active={state.caseSensitive || undefined}
                                onClick={() =>
                                    editor.commands.setCaseSensitive(!state.caseSensitive)
                                }
                            >
                                <CaseSensitiveIcon />
                            </InputGroupButton>
                            <InputGroupButton
                                size="icon-sm"
                                variant={state.wholeWord ? "secondary" : "ghost"}
                                aria-pressed={state.wholeWord}
                                data-active={state.wholeWord || undefined}
                                onClick={() =>
                                    editor.commands.setWholeWord(!state.wholeWord)
                                }
                            >
                                <WholeWordIcon />
                            </InputGroupButton>
                            <InputGroupButton
                                size="icon-sm"
                                disabled={state.resultCount === 0}
                                onClick={() => editor.commands.goToPreviousResult()}
                            >
                                <ChevronUpIcon />
                            </InputGroupButton>
                            <InputGroupButton
                                size="icon-sm"
                                disabled={state.resultCount === 0}
                                onClick={() => editor.commands.goToNextResult()}
                            >
                                <ChevronDownIcon />
                            </InputGroupButton>
                        </InputGroupAddon>
                    </InputGroup>
                    <Collapsible open={replaceOpen} onOpenChange={setReplaceOpen}>
                        <CollapsibleContent>
                            <InputGroup>
                                <InputGroupInput
                                    aria-label="Replace"
                                    placeholder="Replace"
                                    value={state.replaceTerm}
                                    onChange={(e) =>
                                        editor.commands.setReplaceTerm(e.currentTarget.value)
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key !== "Enter") return;
                                        e.preventDefault();
                                        editor.commands.replace();
                                    }}
                                />
                                <InputGroupAddon align="inline-end">
                                    <InputGroupButton
                                        size="icon-sm"
                                        disabled={state.resultCount === 0}
                                        onClick={() => editor.commands.replace()}
                                        aria-label="Replace"
                                    >
                                        <ReplaceIcon />
                                    </InputGroupButton>
                                    <InputGroupButton
                                        size="sm"
                                        disabled={state.resultCount === 0}
                                        onClick={() => editor.commands.replaceAll()}
                                    >
                                        All
                                    </InputGroupButton>
                                </InputGroupAddon>
                            </InputGroup>
                        </CollapsibleContent>
                    </Collapsible>
                </div>
                <Button
                    className="mt-0.5 shrink-0"
                    onClick={closePanel}
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Close find and replace"
                >
                    <XIcon />
                </Button>
            </div>
    )
}