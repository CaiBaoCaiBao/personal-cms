"use client";

import { FloatingMenu } from "@tiptap/react/menus";
import { useEditorState, useTiptap } from "@tiptap/react";
import type { Editor } from "@tiptap/react";
import type { FloatingMenuPluginProps } from "@tiptap/extension-floating-menu";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import type { MenuBtnConfig } from "../type";
import { FLOATING_SCOPES, SLOT_ORDER } from "../constant";
import { MenuBtn } from "./menu-btn";
import { MenuDropdown } from "./menu-dropdown";
import { menuBarConfig } from "./menu-bar.config";
import { menuCommand } from "./menu-command";

type FloatingScope = (typeof FLOATING_SCOPES)[number];

const FLOATING_OPTIONS: NonNullable<FloatingMenuPluginProps["options"]> = {
    strategy: "absolute",
    placement: "bottom-start",
    offset: 8,
    flip: true,
    shift: true,
    inline: true,
};

function getItemsForScope(scope: FloatingScope): MenuBtnConfig[] {
    return menuBarConfig.flatMap((group) =>
        group.children.filter((item) => item.scope.includes(scope)),
    );
}

function currentFloatingScope(editor: Editor): FloatingScope {
    return editor.isActive("heading") ? "h-floating" : "p-floating";
}

function isEmptyRootTextBlock(editor: Editor) {
    const { selection } = editor.state;
    const { $anchor, empty } = selection;
    if (!editor.isEditable || !editor.view.hasFocus() || !empty) return false;
    if ($anchor.depth !== 1) return false;

    const parent = $anchor.parent;
    return (
        parent.isTextblock &&
        !parent.type.spec.code &&
        parent.childCount === 0 &&
        !parent.textContent
    );
}

function FloatingMenuItems({
    editor,
    className,
}: {
    editor: Editor;
    className?: string;
}) {
    const scope = useEditorState({
        editor,
        selector: ({ editor: current }) => currentFloatingScope(current),
    });

    const items = getItemsForScope(scope);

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

    const groups = SLOT_ORDER.map((slot) => ({
        slot,
        items: items.filter((item) => item.slot === slot),
    })).filter((group) => group.items.length > 0);

    if (groups.length === 0) return null;

    return (
        <div
            data-slot="editor-floating-menu"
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

export function JLFloatingMenu() {
    const { editor } = useTiptap();
    const isMobile = useIsMobile();

    if (!editor) return null;

    return (
        <FloatingMenu
            pluginKey="jl-floating"
            editor={editor}
            options={FLOATING_OPTIONS}
            shouldShow={({ editor: current }) =>
                !isMobile && isEmptyRootTextBlock(current)
            }
        >
            <FloatingMenuItems editor={editor} />
        </FloatingMenu>
    );
}
