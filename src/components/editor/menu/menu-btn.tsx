"use client";
import {
    Tooltip,
    TooltipTrigger,
    TooltipContent
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { MenuBtnConfig, MenuCommand } from "../type";
import type { Editor } from "@tiptap/react";

interface Props {
    item: MenuBtnConfig,
    command: MenuCommand,
    editor: Editor,
}

export function MenuBtn({ item, command, editor }: Props) {
    const Icon = item.icon;
    return (
        <Tooltip>
            <TooltipTrigger
                render={
                    <Button
                        size="icon-sm"
                        variant={command.isActive(editor) ? 'secondary' : 'outline'}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => command.run(editor)}
                        disabled={command.isDisabled(editor)}
                    >
                        <Icon />
                    </Button>
                }
            />
            <TooltipContent >
                {item.label}
            </TooltipContent>
        </Tooltip>
    )
}