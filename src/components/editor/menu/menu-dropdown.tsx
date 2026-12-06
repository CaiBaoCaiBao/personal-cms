"use client";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { MenuDropdownOptions } from "../type";
import {
    useEditorState,
    type Editor
} from "@tiptap/react";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { cn } from "cn";
import { menuCommands } from "./menu-commands";

function ColorSwatch({ color, active }: { color: string; active?: boolean }) {
    return (
        <span
            aria-hidden
            className={cn(
                "size-3 shrink-0 rounded-[3px] ring-1 ring-foreground/25",
                active && "ring-2 ring-foreground",
            )}
            style={{ backgroundColor: color }}
        />
    );
}

interface Props {
    item: MenuDropdownOptions;
    editor: Editor;
}

export function MenuDropdown({ item, editor }: Props) {
    const activeId = useEditorState({
        editor,
        selector: ({ editor: current }) =>
            item.items.find((option) => menuCommands[option.id]?.isActive?.(current))
                ?.id ?? null,
    });
    const activeOption = item.items.find((option) => option.id === activeId);
    const TriggerIcon = item.icon;
    const triggerLabel = activeOption?.label ?? item.label;
    const isActive = Boolean(activeOption);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        aria-label={triggerLabel}
                        size="xs"
                        variant={isActive ? "secondary" : "outline"}
                    >
                        {activeOption?.color ? (
                            <ColorSwatch color={activeOption.color} active />
                        ) : (
                            <TriggerIcon />
                        )}
                        <ChevronDown />
                        <span className="sr-only">{triggerLabel}</span>
                    </Button>
                }
            />
            <DropdownMenuContent className="w-auto min-w-32 origin-top-left duration-0 data-open:animate-none data-closed:animate-none">
                {item.items.map((option) => {
                    const command = menuCommands[option.id];
                    if (!command) return null;
                    const OptionIcon = option.icon;
                    const active = option.id === activeId;

                    return (
                        <DropdownMenuItem
                            key={option.id}
                            disabled={command.isDisabled?.(editor)}
                            onClick={() => command.run(editor)}
                            className={active ? "secondary" : undefined}
                        >
                            {option.color ? (
                                <ColorSwatch color={option.color} active={active} />
                            ) : OptionIcon ? (
                                <OptionIcon />
                            ) : null}
                            {option.label}
                        </DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
