"use client";

import { FloatingMenu } from "@tiptap/react/menus";
import { useEditorState, useTiptap } from "@tiptap/react";
import type { Editor } from "@tiptap/react";
import type { FloatingMenuPluginProps } from "@tiptap/extension-floating-menu";
import { useIsMobile } from "@/hooks/use-mobile";
import { FLOATING_SCOPES } from "../constant";
import { FLOATING_MENU_PLUGIN_KEY } from "./menu-scroll-sync";
import { useMenuFloatingOptions } from "./use-menu-floating-options";
import {
    getItemsForScope,
    MenuToolbarItems,
} from "./menu-toolbar-items";

type FloatingScope = (typeof FLOATING_SCOPES)[number];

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

function FloatingMenuItems({ editor }: { editor: Editor }) {
    const scope = useEditorState({
        editor,
        selector: ({ editor: current }) => currentFloatingScope(current),
    });
    const items = getItemsForScope(scope);

    return (
        <MenuToolbarItems
            editor={editor}
            items={items}
            slot="editor-floating-menu"
            className="max-w-xs"
        />
    );
}

export function JLFloatingMenu() {
    const { editor } = useTiptap();
    const isMobile = useIsMobile();
    const options = useMenuFloatingOptions() satisfies NonNullable<
        FloatingMenuPluginProps["options"]
    >;

    if (isMobile || !editor) return null;

    return (
        <FloatingMenu
            pluginKey={FLOATING_MENU_PLUGIN_KEY}
            editor={editor}
            resizeDelay={0}
            options={options}
            shouldShow={({ editor: current }) =>
                isEmptyRootTextBlock(current)
            }
        >
            <FloatingMenuItems editor={editor} />
        </FloatingMenu>
    );
}
