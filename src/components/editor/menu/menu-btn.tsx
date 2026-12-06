"use client";

import { Button } from "@/components/ui/button";
import type { MenuCommand } from "./menu-commands";
import {
    useEditorState,
    type Editor,
} from "@tiptap/react";
import type { MenuBtnOptions } from "../type";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

interface Props {
    item: MenuBtnOptions;
    command: MenuCommand;
    editor: Editor;
}

export function MenuBtn({ item, command, editor }: Props) {
    const Icon = item.icon;
    const { isActive, isDisabled } = useEditorState({
        editor,
        selector: ({ editor: current }) => ({
            isActive: Boolean(command.isActive?.(current)),
            isDisabled: Boolean(command.isDisabled?.(current)),
        }),
    });

    return (
        <Tooltip>
            <TooltipTrigger
                render={<Button
                    size="icon-xs"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => command.run(editor)}
                    variant={isActive ? "secondary" : "outline"}
                    disabled={isDisabled}
                    aria-label={item.label}
                >
                    <Icon />
                    <span className="sr-only">{item.label}</span>
                </Button>}
            />
            <TooltipContent>
                {item.label}
            </TooltipContent>
        </Tooltip>
    )
}