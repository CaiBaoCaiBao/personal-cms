import { BubbleMenu as TiptapBubbleMenu } from '@tiptap/react/menus';
import { useTiptap } from "@tiptap/react";
import { MenuDropdown } from "./menu-dropdown";
import { editorMenuConfig } from "../editor.config";
import { MenuBtn } from "./menu-btn";
import { menuCommands } from "./menu-commands";

export function BubbleMenu() {
    const { editor } = useTiptap();

    return (
        <TiptapBubbleMenu editor={editor}>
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
        </TiptapBubbleMenu>
    )
}