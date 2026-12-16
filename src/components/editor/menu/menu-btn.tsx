"use client";

import { useRef, useState } from "react";
import {
    Tooltip,
    TooltipTrigger,
    TooltipContent,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { MenuBtnConfig, MenuCommand } from "../type";
import { useEditorState, type Editor } from "@tiptap/react";
import { cn } from "@/lib/utils";

const MENU_HOST_SELECTOR =
    "[data-slot='editor-floating-menu'], [data-slot='editor-bubble-menu'], [data-slot='editor-fixed-menu']";

interface Props {
    item: MenuBtnConfig;
    command: MenuCommand;
    editor: Editor;
    showLabel?: boolean;
}

export function MenuBtn({
    item,
    command,
    editor,
    showLabel = false,
}: Props) {
    const Icon = item.icon;
    const showTooltip = !showLabel && item.label.length > 0;
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(
        null,
    );
    const active = useEditorState({
        editor,
        selector: ({ editor: current }) => command.isActive(current),
    });

    return (
        <Tooltip
            onOpenChange={(open) => {
                if (!open || !showTooltip) return;
                // 与 Dropdown 相同：Portal 进 TipTap 浮动层，工具栏藏起时一起消失
                const host =
                    triggerRef.current
                        ?.closest(MENU_HOST_SELECTOR)
                        ?.parentElement ?? null;
                setPortalContainer(host);
            }}
        >
            <TooltipTrigger
                render={
                    <Button
                        ref={triggerRef}
                        size={showLabel ? "xs" : "icon-sm"}
                        variant={active ? "outline" : "ghost"}
                        className={cn(showLabel && "w-full justify-start")}
                        onMouseDown={(event) => {
                            event.preventDefault();
                        }}
                        onClick={() => command.run(editor)}
                        disabled={command.isDisabled(editor)}
                    >
                        <Icon />
                        {showLabel && item.label}
                    </Button>
                }
            />
            {showTooltip && (
                <TooltipContent container={portalContainer}>
                    {item.label}
                </TooltipContent>
            )}
        </Tooltip>
    );
}
