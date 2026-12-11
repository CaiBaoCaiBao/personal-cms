"use client";

import { useState } from "react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer";
import type { MenuDropdownItem, MenuDropdownOptions } from "../type";
import {
    useEditorState,
    type Editor
} from "@tiptap/react";
import { Button } from "@/components/ui/button";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "cn";
import { menuCommands } from "./menu-commands";

function ColorSwatch({ color }: { color: string }) {
    return (
        <span
            aria-hidden
            className={cn(
                "size-3 shrink-0 rounded-[3px] ring-1 ring-foreground/25",
            )}
            style={{ backgroundColor: color }}
        />
    );
}

function keepEditorSelection(event: { preventDefault: () => void }) {
    event.preventDefault();
}

function OptionVisual({ option }: { option: MenuDropdownItem }) {
    const OptionIcon = option.icon;
    if (option.color) return <ColorSwatch color={option.color} />;
    if (OptionIcon) return <OptionIcon />;
    return null;
}

interface Props {
    item: MenuDropdownOptions;
    editor: Editor;
    /** 横向工具栏：紧凑触发器；移动端用底部抽屉 */
    compact?: boolean;
}

export function MenuDropdown({ item, editor, compact = false }: Props) {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const activeId = useEditorState({
        editor,
        selector: ({ editor: current }) =>
            item.items.find((option) => menuCommands[option.id]?.isActive?.(current))
                ?.id ?? null,
    });
    const activeOption = item.items.find((option) => option.id === activeId);
    const TriggerIcon = item.icon;
    const triggerLabel = activeOption?.label ?? item.label;
    const triggerShort = activeOption?.short ?? activeOption?.label ?? item.label;
    const isActive = Boolean(activeOption);

    const triggerButton = (
        <Button
            aria-label={triggerLabel}
            size="sm"
            className={
                compact
                    ? "h-7 shrink-0 gap-0.5 px-1.5 text-xs font-medium"
                    : "w-full justify-start"
            }
            variant={isActive ? "secondary" : compact ? "ghost" : "outline"}
            onMouseDown={keepEditorSelection}
        >
            {compact ? (
                <>
                    {activeOption?.color ? (
                        <ColorSwatch color={activeOption.color} />
                    ) : activeOption?.short ? (
                        <span className="max-w-10 truncate">{triggerShort}</span>
                    ) : (
                        <TriggerIcon />
                    )}
                    <ChevronDown className="size-3 opacity-60" />
                </>
            ) : (
                <>
                    {activeOption?.color ? (
                        <ColorSwatch color={activeOption.color} />
                    ) : (
                        <TriggerIcon />
                    )}
                    {triggerLabel}
                </>
            )}
        </Button>
    );

    const runOption = (optionId: string) => {
        const command = menuCommands[optionId];
        if (!command || command.isDisabled?.(editor)) return;
        command.run(editor);
    };

    if (compact) {
        return (
            <Drawer
                showSwipeHandle
                open={drawerOpen}
                onOpenChange={setDrawerOpen}
            >
                <DrawerTrigger
                    render={triggerButton}
                />
                <DrawerContent className="data-[swipe-direction=down]:max-h-[min(28rem,80dvh)]">
                    <DrawerHeader className="pb-2">
                        <DrawerTitle>{item.label}</DrawerTitle>
                    </DrawerHeader>
                    <div
                        role="listbox"
                        aria-label={item.label}
                        className="flex flex-col gap-1 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
                    >
                        {item.items.map((option) => {
                            const command = menuCommands[option.id];
                            if (!command) return null;
                            const active = option.id === activeId;
                            const disabled = Boolean(command.isDisabled?.(editor));

                            return (
                                <DrawerClose
                                    key={option.id}
                                    disabled={disabled}
                                    render={
                                        <button
                                            type="button"
                                            role="option"
                                            aria-selected={active}
                                            disabled={disabled}
                                            onMouseDown={keepEditorSelection}
                                            onClick={() => runOption(option.id)}
                                            className={cn(
                                                "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors",
                                                "hover:bg-accent disabled:pointer-events-none disabled:opacity-50",
                                                active && "bg-accent",
                                            )}
                                        />
                                    }
                                >
                                    <OptionVisual option={option} />
                                    <span className="min-w-0 flex-1 truncate">{option.label}</span>
                                    {active ? (
                                        <Check className="size-4 shrink-0 text-foreground" />
                                    ) : null}
                                </DrawerClose>
                            );
                        })}
                    </div>
                </DrawerContent>
            </Drawer>
        );
    }

    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger render={triggerButton} />
            <DropdownMenuContent
                side="right"
                sideOffset={10}
                className="w-auto min-w-32 origin-top-left duration-0 data-open:animate-none data-closed:animate-none"
            >
                {item.items.map((option) => {
                    const command = menuCommands[option.id];
                    if (!command) return null;
                    const active = option.id === activeId;

                    return (
                        <DropdownMenuItem
                            key={option.id}
                            disabled={command.isDisabled?.(editor)}
                            onMouseDown={keepEditorSelection}
                            onClick={() => runOption(option.id)}
                            className={active ? "bg-accent" : undefined}
                        >
                            <OptionVisual option={option} />
                            {option.label}
                            {active ? <Check className="ml-auto size-3.5" /> : null}
                        </DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
