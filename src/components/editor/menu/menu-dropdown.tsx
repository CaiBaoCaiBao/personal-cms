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
import { menuCommands } from "./menu-commands";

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
    const TriggerIcon = activeOption?.icon ?? item.icon;
    const triggerLabel = activeOption?.label ?? item.label;
    const isActive = Boolean(activeOption);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        aria-label={triggerLabel}
                        size="xs"
                        variant={isActive ? "default" : "outline"}
                    >
                        <TriggerIcon />
                        <ChevronDown />
                        <span className="sr-only">{triggerLabel}</span>
                    </Button>
                }
            />
            <DropdownMenuContent>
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
                            className={active ? "bg-accent" : undefined}
                        >
                            <OptionIcon />
                            {option.label}
                        </DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}