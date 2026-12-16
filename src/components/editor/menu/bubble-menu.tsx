"use client";

import { BubbleMenu } from "@tiptap/react/menus";
import { useTiptap, useEditorState, type Editor } from "@tiptap/react";
import { BUBBLE_SCOPES } from "../constant";
import type { BubbleMenuOptions } from "@tiptap/extension-bubble-menu";
import { useIsMobile } from "@/hooks/use-mobile";
import { BUBBLE_MENU_PLUGIN_KEY } from "./menu-scroll-sync";
import { useMenuFloatingOptions } from "./use-menu-floating-options";
import {
    getItemsForScope,
    MenuToolbarItems,
} from "./menu-toolbar-items";

type BubbleScope = (typeof BUBBLE_SCOPES)[number];

function currentBubbleScope(editor: Editor): BubbleScope {
    return editor.isActive("heading") ? "h-bubble" : "p-bubble";
}


function BubbleMenuItems({ editor }: { editor: Editor }) {
    const scope = useEditorState({
        editor,
        selector: ({ editor: current }) => currentBubbleScope(current),
    });
    const items = getItemsForScope(scope);

    return (
        <MenuToolbarItems
            editor={editor}
            items={items}
            slot="editor-bubble-menu"
        />
    );
}

export function JLBubbleMenu() {
    const { editor } = useTiptap();
    const isMobile = useIsMobile();
    const options = useMenuFloatingOptions() satisfies NonNullable<
        BubbleMenuOptions["options"]
    >;

    if (isMobile || !editor) return null;

    return (
        <BubbleMenu
            pluginKey={BUBBLE_MENU_PLUGIN_KEY}
            editor={editor}
            resizeDelay={0}
            options={options}
        >
            <BubbleMenuItems editor={editor} />
        </BubbleMenu>
    );
}
