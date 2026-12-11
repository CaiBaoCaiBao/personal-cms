"use client";

import { Button } from "@/components/ui/button";
import type { MenuCommand } from "./menu-commands";
import {
    useEditorState,
    type Editor,
} from "@tiptap/react";
import type { MenuBtnOptions } from "../type";

interface Props {
    item: MenuBtnOptions;
    command: MenuCommand;
    editor: Editor;
    /** 横向工具栏：仅图标，不占满宽度 */
    compact?: boolean;
}

export function MenuBtn({ item, command, editor, compact = false }: Props) {
    const Icon = item.icon;
    const { isActive, isDisabled } = useEditorState({
        editor,
        selector: ({ editor: current }) => ({
            isActive: Boolean(command.isActive?.(current)),
            isDisabled: Boolean(command.isDisabled?.(current)),
        }),
    });

    return (
        <Button
            size={compact ? "icon-sm" : "sm"}
            className={compact ? "shrink-0" : "w-full justify-start"}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => command.run(editor)}
            variant={isActive ? "secondary" : compact ? "ghost" : "outline"}
            disabled={isDisabled}
            aria-label={item.label}
            aria-pressed={isActive}
        >
            <Icon />
            {compact ? null : item.label}
        </Button>
    );
}
