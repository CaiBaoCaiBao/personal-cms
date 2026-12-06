import { FloatingMenu as TiptapFloatingMenu } from "@tiptap/react/menus";
import { useTiptap, type Editor } from "@tiptap/react";
import type { EditorState } from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";
import { MenuDropdown } from "./menu-dropdown";
import { editorMenuConfig } from "../editor.config";
import { MenuBtn } from "./menu-btn";
import { menuCommands } from "./menu-commands";

const floatingMenuClassName =
    "z-30 flex w-max min-w-36 flex-col items-stretch rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg select-none [&_[data-slot=button].bg-background]:border-transparent [&_[data-slot=button].bg-background]:bg-transparent [&_[data-slot=button].bg-background]:shadow-none";

const floatingMenuOptions = {
    placement: "left-start" as const,
    offset: 8,
    flip: {
        fallbackPlacements: ["bottom-start", "top-end"] as Array<
            "bottom-start" | "top-end"
        >,
    },
    shift: { padding: 8 },
};

function isEmptyRootBlock(state: EditorState) {
    const { empty, $anchor } = state.selection;
    const parent = $anchor.parent;
    const typeName = parent.type.name;

    return (
        empty &&
        $anchor.depth === 1 &&
        (typeName === "paragraph" || typeName === "heading") &&
        parent.isTextblock &&
        !parent.type.spec.code &&
        parent.childCount === 0 &&
        parent.textContent.length === 0
    );
}

function shouldShowEmptyBlock({
    editor,
    view,
    state,
    element,
}: {
    editor: Editor;
    view: EditorView;
    state: EditorState;
    element?: HTMLElement;
}) {
    if (editor.storage.link.open || editor.storage.textColor?.open) return false;
    const menuHasFocus = !!element?.contains(document.activeElement);
    return editor.isEditable && (view.hasFocus() || menuHasFocus) && isEmptyRootBlock(state);
}

function FloatingMenuItems({ editor }: { editor: Editor }) {
    const groups = editorMenuConfig
        .map((group) => ({
            ...group,
            children: group.children.filter(
                (btn) =>
                    btn.scope.includes("paragraph-floating") ||
                    btn.scope.includes("heading-floating"),
            ),
        }))
        .filter((group) => group.children.length > 0);

    return groups.map((group, index) => (
        <div key={group.id} className="flex flex-col gap-0.5">
            {group.children.map((btn) => {
                if (btn.items?.length) {
                    return (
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
                    );
                }

                const command = menuCommands[btn.id];
                if (!command) return null;

                return (
                    <MenuBtn
                        key={btn.id}
                        editor={editor}
                        item={btn}
                        command={command}
                    />
                );
            })}
        </div>
    ));
}

export function FloatingMenus() {
    const { editor } = useTiptap();

    return (
        <TiptapFloatingMenu
            editor={editor}
            pluginKey="emptyBlockFloatingMenu"
            shouldShow={shouldShowEmptyBlock}
            options={floatingMenuOptions}
            data-slot="editor-floating-menu"
            data-not-typeset=""
            className={floatingMenuClassName}
        >
            <FloatingMenuItems editor={editor} />
        </TiptapFloatingMenu>
    );
}
