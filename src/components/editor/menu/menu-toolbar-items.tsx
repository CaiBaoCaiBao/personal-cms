"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { MenuBtnConfig, MenuScope } from "../type";
import { SLOT_ORDER } from "../constant";
import { MenuBtn } from "./menu-btn";
import { MenuDropdown } from "./menu-dropdown";
import { menuBarConfig } from "./menu-bar.config";
import { menuCommand } from "./menu-command";

export function getItemsForScope(scope: MenuScope): MenuBtnConfig[] {
    return menuBarConfig.flatMap((group) =>
        group.children.filter((item) => item.scope.includes(scope)),
    );
}

/** 订阅按钮 active/disabled，避免工具条不随选区刷新 */
export function useMenuItemsState(editor: Editor, items: MenuBtnConfig[]) {
    useEditorState({
        editor,
        selector: ({ editor: current }) =>
            items
                .map((item) => {
                    if (item.items?.length) {
                        return item.items
                            .map((option) => {
                                const cmd = menuCommand[option.id];
                                return `${cmd?.isActive(current)}:${cmd?.isDisabled(current)}`;
                            })
                            .join(",");
                    }
                    const cmd = menuCommand[item.id];
                    return `${cmd?.isActive(current)}:${cmd?.isDisabled(current)}`;
                })
                .join("|"),
    });
}

export function MenuToolbarItems({
    editor,
    items,
    slot,
    className,
}: {
    editor: Editor;
    items: MenuBtnConfig[];
    slot: string;
    className?: string;
}) {
    useMenuItemsState(editor, items);

    const groups = SLOT_ORDER.map((orderSlot) => ({
        slot: orderSlot,
        items: items.filter((item) => item.slot === orderSlot),
    })).filter((group) => group.items.length > 0);

    if (groups.length === 0) return null;

    return (
        <div
            data-slot={slot}
            className={cn(
                "flex items-center gap-1 rounded-md border bg-background p-1 shadow-sm",
                className,
            )}
        >
            {groups.map((group, index) => (
                <div key={group.slot} className="flex items-center gap-1">
                    {index > 0 && (
                        <Separator orientation="vertical" className="mx-0.5 h-6" />
                    )}
                    {group.items.map((item) => {
                        if (item.items?.length) {
                            return (
                                <MenuDropdown
                                    key={item.id}
                                    item={item}
                                    editor={editor}
                                />
                            );
                        }

                        const command = menuCommand[item.id];
                        if (!command) return null;

                        return (
                            <MenuBtn
                                key={item.id}
                                item={item}
                                command={command}
                                editor={editor}
                            />
                        );
                    })}
                </div>
            ))}
        </div>
    );
}
