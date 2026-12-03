"use client";
import { useTiptap } from "@tiptap/react";
import { MenuDropdown } from "./menu-dropdown";
import { editorMenuConfig } from "../editor.config";
import { MenuBtn } from "./menu-btn";
import { menuCommands } from "./menu-commands";

export function FixedMenu() {
    const { editor } = useTiptap();

    return (
        <div
            data-slot="editor-fixed-menu"
            className="flex shrink-0 items-center gap-1 p-2 select-none"
        >
            {editorMenuConfig.map((group) => (
                <div key={group.id} className="flex items-center gap-1">
                    {group.children
                        .filter((btn) => btn.scope.includes("fixed"))
                        .map((btn) =>
                            btn.items?.length ? (
                                <MenuDropdown
                                    key={btn.id}
                                    editor={editor}
                                    item={{
                                        id: btn.id,
                                        label: btn.label,
                                        icon: btn.icon,
                                        items: btn.items,
                                    }}
                                />
                            ) : (
                                <MenuBtn
                                    key={btn.id}
                                    editor={editor}
                                    item={btn}
                                    command={menuCommands[btn.id]}
                                />
                            ),
                        )}
                </div>
            ))}
        </div>
    )
}