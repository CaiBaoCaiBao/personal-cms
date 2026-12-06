"use client";

import { BubbleMenu as TiptapBubbleMenu } from "@tiptap/react/menus";
import { useEditorState, useTiptap, type Editor } from "@tiptap/react";
import { TextSelection, type EditorState } from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";
import { Fragment } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { editorMenuConfig, type MenuButtonConfig, type MenuItem } from "../editor.config";
import { menuCommands } from "./menu-commands";

const bubbleMenuClassName =
    "z-30 flex w-max items-center gap-0.5 rounded-lg border bg-popover p-1 text-popover-foreground shadow-md select-none";

const bubbleMenuOptions = {
    placement: "top" as const,
    offset: 8,
    flip: {
        fallbackPlacements: ["bottom"] as Array<"bottom">,
    },
    shift: { padding: 8 },
};

const bubbleMenuSuspendHide = { current: false };
let bubbleMenuSelection: { from: number; to: number } | null = null;

const bubbleToolbarGroups = editorMenuConfig
    .map((group) => ({
        id: group.id,
        children: group.children.filter((child) => child.bubble),
    }))
    .filter((group) => group.children.length > 0);

const bubbleTextBlockTypes = new Set(["paragraph", "heading"]);

function isSupportedTextSelection(doc: EditorState["doc"], from: number, to: number) {
    const types = new Set<string>();

    doc.nodesBetween(from, to, (node) => {
        if (!node.isTextblock) return;
        types.add(node.type.name);
        return false;
    });

    if (types.size === 0) return false;

    for (const type of types) {
        if (!bubbleTextBlockTypes.has(type)) return false;
    }

    return true;
}

function shouldShowTextBlock({
    editor,
    view,
    state,
    from,
    to,
    element,
}: {
    editor: Editor;
    view: EditorView;
    state: EditorState;
    from: number;
    to: number;
    element?: HTMLElement;
}) {
    const { doc, selection } = state;
    const isEmptyTextBlock = selection instanceof TextSelection && !doc.textBetween(from, to).length;
    const menuHasFocus = !!element?.contains(document.activeElement);

    if (
        editor.storage.link.open ||
        editor.storage.textColor?.open ||
        !(view.hasFocus() || menuHasFocus || bubbleMenuSuspendHide.current) ||
        selection.empty ||
        isEmptyTextBlock ||
        !editor.isEditable
    ) {
        return false;
    }

    return isSupportedTextSelection(doc, from, to);
}

function keepEditorSelection(event: { preventDefault: () => void }) {
    event.preventDefault();
}

function rememberSelection(editor: Editor) {
    const { from, to } = editor.state.selection;
    bubbleMenuSelection = from === to ? bubbleMenuSelection : { from, to };
}

function restoreSelection(editor: Editor) {
    const selection = bubbleMenuSelection;
    bubbleMenuSelection = null;
    if (!selection || editor.isDestroyed) return;
    if (selection.to > editor.state.doc.content.size) return;
    editor.chain().focus().setTextSelection(selection).run();
    editor.view.dispatch(editor.state.tr.setMeta("textBlockBubbleMenu", "show"));
}

function onToolbarMenuOpenChange(editor: Editor, open: boolean) {
    bubbleMenuSuspendHide.current = open;
    if (open) rememberSelection(editor);
}

function onToolbarMenuOpenChangeComplete(editor: Editor, open: boolean) {
    if (open) return;
    window.setTimeout(() => {
        if (bubbleMenuSuspendHide.current) return;
        restoreSelection(editor);
    }, 0);
}

function BubbleDivider() {
    return <span aria-hidden className="mx-0.5 h-4 w-px shrink-0 bg-border" />;
}

function BubbleIconButton({
    editor,
    item,
}: {
    editor: Editor;
    item: MenuButtonConfig;
}) {
    const command = menuCommands[item.id];
    const Icon = item.icon;
    const { isActive, isDisabled } = useEditorState({
        editor,
        selector: ({ editor: current }) => ({
            isActive: Boolean(command?.isActive?.(current)),
            isDisabled: Boolean(command?.isDisabled?.(current)),
        }),
    });

    if (!command) return null;

    return (
        <Tooltip>
            <TooltipTrigger
                render={
                    <Button
                        size="icon-sm"
                        variant={isActive ? "secondary" : "ghost"}
                        aria-label={item.label}
                        aria-pressed={isActive}
                        disabled={isDisabled}
                        onMouseDown={keepEditorSelection}
                        onClick={() => command.run(editor)}
                    />
                }
            >
                <Icon />
            </TooltipTrigger>
            <TooltipContent side="bottom">{item.label}</TooltipContent>
        </Tooltip>
    );
}

function BlockTypeMenu({ editor, item }: { editor: Editor; item: MenuButtonConfig }) {
    const options = item.items ?? [];
    const activeId = useEditorState({
        editor,
        selector: ({ editor: current }) =>
            options.find((option) => menuCommands[option.id]?.isActive?.(current))?.id
            ?? options[0]?.id
            ?? null,
    });
    const active = options.find((option) => option.id === activeId) ?? options[0];
    if (!active) return null;

    return (
        <DropdownMenu
            modal={false}
            onOpenChange={(open) => onToolbarMenuOpenChange(editor, open)}
            onOpenChangeComplete={(open) => onToolbarMenuOpenChangeComplete(editor, open)}
        >
            <DropdownMenuTrigger
                render={
                    <Button
                        size="sm"
                        variant="ghost"
                        aria-label={active.label}
                        className="h-7 w-16 justify-between px-1.5 text-xs font-medium"
                        onMouseDown={keepEditorSelection}
                    />
                }
            >
                <span>{active.short ?? active.label}</span>
                <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                side="bottom"
                align="start"
                sideOffset={8}
                className="min-w-36 duration-0 data-open:animate-none data-closed:animate-none"
            >
                {options.map((option) => (
                    <BlockTypeItem
                        key={option.id}
                        editor={editor}
                        option={option}
                        active={option.id === activeId}
                    />
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function BlockTypeItem({
    editor,
    option,
    active,
}: {
    editor: Editor;
    option: MenuItem;
    active: boolean;
}) {
    const command = menuCommands[option.id];
    const Icon = option.icon;
    if (!command) return null;

    return (
        <DropdownMenuItem
            onMouseDown={keepEditorSelection}
            onClick={() => command.run(editor)}
            className={active ? "bg-accent" : undefined}
        >
            {Icon ? <Icon /> : null}
            {option.label}
            {active ? <Check className="ml-auto size-3.5" /> : null}
        </DropdownMenuItem>
    );
}

function AlignMenu({ editor, item }: { editor: Editor; item: MenuButtonConfig }) {
    const options = item.items ?? [];
    const activeId = useEditorState({
        editor,
        selector: ({ editor: current }) =>
            options.find((option) => menuCommands[option.id]?.isActive?.(current))?.id
            ?? options[0]?.id
            ?? null,
    });
    const active = options.find((option) => option.id === activeId) ?? options[0];
    if (!active) return null;
    const Icon = active.icon ?? item.icon;

    return (
        <DropdownMenu
            modal={false}
            onOpenChange={(open) => onToolbarMenuOpenChange(editor, open)}
            onOpenChangeComplete={(open) => onToolbarMenuOpenChangeComplete(editor, open)}
        >
            <DropdownMenuTrigger
                render={
                    <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={active.label}
                        onMouseDown={keepEditorSelection}
                    />
                }
            >
                <Icon />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                side="bottom"
                align="start"
                sideOffset={8}
                className="min-w-36 duration-0 data-open:animate-none data-closed:animate-none"
            >
                {options.map((option) => (
                    <BlockTypeItem
                        key={option.id}
                        editor={editor}
                        option={option}
                        active={option.id === activeId}
                    />
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function ColorMenu({ editor, item }: { editor: Editor; item: MenuButtonConfig }) {
    const command = menuCommands[item.id];
    const Icon = item.icon;
    const { textColor, highlightColor, pressed, disabled } = useEditorState({
        editor,
        selector: ({ editor: current }) => ({
            textColor: (current.getAttributes("textStyle").color as string | undefined) || null,
            highlightColor: (current.getAttributes("highlight").color as string | undefined) || null,
            pressed: Boolean(command?.isActive?.(current)),
            disabled: Boolean(command?.isDisabled?.(current)),
        }),
    });

    if (!command) return null;

    return (
        <Tooltip>
            <TooltipTrigger
                render={
                    <Button
                        size="icon-sm"
                        variant={pressed ? "secondary" : "ghost"}
                        aria-label={item.label}
                        aria-pressed={pressed}
                        disabled={disabled}
                        onMouseDown={keepEditorSelection}
                        onClick={() => command.run(editor)}
                    />
                }
            >
                <span className="flex flex-col items-center gap-px">
                    <Icon style={{ color: textColor ?? undefined }} />
                    <span
                        aria-hidden
                        className="h-0.5 w-3.5 rounded-full"
                        style={{
                            backgroundColor: highlightColor ?? "currentColor",
                            opacity: highlightColor ? 1 : 0.35,
                        }}
                    />
                </span>
            </TooltipTrigger>
            <TooltipContent side="bottom">{item.label}</TooltipContent>
        </Tooltip>
    );
}

function MoreMenu({ editor, items }: { editor: Editor; items: MenuButtonConfig[] }) {
    const activeMap = useEditorState({
        editor,
        selector: ({ editor: current }) =>
            Object.fromEntries(
                items.map((item) => [item.id, Boolean(menuCommands[item.id]?.isActive?.(current))]),
            ),
    });

    return (
        <DropdownMenu
            modal={false}
            onOpenChange={(open) => onToolbarMenuOpenChange(editor, open)}
            onOpenChangeComplete={(open) => onToolbarMenuOpenChangeComplete(editor, open)}
        >
            <DropdownMenuTrigger
                render={
                    <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label="More"
                        onMouseDown={keepEditorSelection}
                    />
                }
            >
                <ChevronDown className="size-3.5 opacity-70" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                side="bottom"
                align="end"
                sideOffset={8}
                className="min-w-36 duration-0 data-open:animate-none data-closed:animate-none"
            >
                {items.map((item) => {
                    const command = menuCommands[item.id];
                    const Icon = item.icon;
                    if (!command) return null;

                    return (
                        <DropdownMenuItem
                            key={item.id}
                            disabled={command.isDisabled?.(editor)}
                            onMouseDown={keepEditorSelection}
                            onClick={() => command.run(editor)}
                            className={activeMap[item.id] ? "bg-accent" : undefined}
                        >
                            <Icon />
                            {item.label}
                            {activeMap[item.id] ? <Check className="ml-auto size-3.5" /> : null}
                        </DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function BubbleToolbar({ editor }: { editor: Editor }) {
    return (
        <TooltipProvider delay={500}>
            {bubbleToolbarGroups.map((group, index) => {
                const overflow = group.children.every((child) => child.bubble === "more");
                return (
                    <Fragment key={group.id}>
                        {index > 0 ? <BubbleDivider /> : null}
                        {overflow ? (
                            <MoreMenu editor={editor} items={group.children} />
                        ) : (
                            group.children.map((child) => {
                                if (child.bubble === "block") {
                                    return <BlockTypeMenu key={child.id} editor={editor} item={child} />;
                                }
                                if (child.bubble === "align") {
                                    return <AlignMenu key={child.id} editor={editor} item={child} />;
                                }
                                if (child.bubble === "swatch") {
                                    return <ColorMenu key={child.id} editor={editor} item={child} />;
                                }
                                return <BubbleIconButton key={child.id} editor={editor} item={child} />;
                            })
                        )}
                    </Fragment>
                );
            })}
        </TooltipProvider>
    );
}

export function BubbleMenus() {
    const { editor } = useTiptap();

    return (
        <TiptapBubbleMenu
            editor={editor}
            pluginKey="textBlockBubbleMenu"
            shouldShow={shouldShowTextBlock}
            options={bubbleMenuOptions}
            data-slot="editor-bubble-menu"
            data-not-typeset=""
            className={bubbleMenuClassName}
            onMouseDown={keepEditorSelection}
        >
            <BubbleToolbar editor={editor} />
        </TiptapBubbleMenu>
    );
}
