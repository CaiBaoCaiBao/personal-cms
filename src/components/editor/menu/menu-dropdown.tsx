"use client";

import { useRef, useState } from "react";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { buttonVariants } from "@/components/ui/button";
import type { MenuBtnConfig } from "../type";
import { useEditorState,type Editor } from "@tiptap/react";
import { menuCommand } from "./menu-command";
import { cn } from "@/lib/utils";

interface Props {
    item: MenuBtnConfig;
    editor: Editor;
    showLabel?: boolean;
}

/** Keep the editor focused so TipTap's floating menu does not hide. */
function keepEditorFocus(event: React.SyntheticEvent) {
    event.preventDefault();
}

export function MenuDropdown({ item, editor, showLabel = false }: Props) {
    const triggerRef = useRef<HTMLButtonElement  | null>(null);
    const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(
        null,
    );

    const active = useEditorState({
        editor,
        selector: ({ editor: current }) =>
            item.items?.find((option) =>
                menuCommand[option.id]?.isActive(current),
            ),
    });
    const Icon = active?.icon ?? item.icon;

    return (
        <DropdownMenu
            modal={false}
            onOpenChange={(open) => {
                if (!open) return;
                // Portal into the TipTap floating-menu host so blur does not hide it.
                const host =
                    triggerRef.current
                        ?.closest(
                            "[data-slot='editor-floating-menu'], [data-slot='editor-bubble-menu'], [data-slot='editor-fixed-menu']",
                        )
                        ?.parentElement ?? null;
                setPortalContainer(host);
            }}
        >
            <DropdownMenuTrigger
                ref={triggerRef}
                aria-label={active?.label ?? item.label}
                className={cn(
                    buttonVariants({
                        size: showLabel ? "xs" : "icon-sm",
                        variant: "secondary",
                    }),
                    showLabel && "w-full justify-start",
                )}
            >
                <Icon />
                {showLabel && (active?.label ?? item.label)}
            </DropdownMenuTrigger>
            {item.items && item.items.length > 0 && (
                <DropdownMenuContent
                    side={showLabel ? "right" : "bottom"}
                    sideOffset={showLabel ? 8 : 12}
                    align={showLabel ? "start" : "end"}
                    container={portalContainer}
                    finalFocus={false}
                    onPointerDown={keepEditorFocus}
                >
                    <DropdownMenuGroup>
                        {item.items.map((option) => {
                            const ItemIcon = option.icon;
                            const cmd = menuCommand[option.id];
                            const isActive = active?.id === option.id;
                            return (
                                <DropdownMenuItem
                                    key={option.id}
                                    disabled={!cmd || cmd.isDisabled(editor)}
                                    onClick={() => {
                                        cmd?.run(editor);
                                        editor.view.focus();
                                    }}
                                    className={cn(isActive && "bg-accent")}
                                >
                                    <ItemIcon />
                                    {option.label}
                                </DropdownMenuItem>
                            );
                        })}
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            )}
        </DropdownMenu>
    );
}
