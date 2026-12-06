import { FloatingMenu as TiptapFloatingMenu } from "@tiptap/react/menus";
import { useTiptap, type Editor } from "@tiptap/react";
import type { EditorState } from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";
import { MenuDropdown } from "./menu-dropdown";
import { editorMenuConfig } from "../editor.config";
import { MenuBtn } from "./menu-btn";
import { menuCommands } from "./menu-commands";

const floatingMenuClassName =
    "z-30 flex w-max items-center rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg select-none [&_[data-slot=button].bg-background]:border-transparent [&_[data-slot=button].bg-background]:bg-transparent [&_[data-slot=button].bg-background]:shadow-none";

const floatingMenuOptions = {
    placement: "top-start" as const,
    offset: 8,
    flip: {
        fallbackPlacements: ["bottom-start" as const],
    },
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
        <div key={group.id} className="flex items-center">
            {index > 0 && (
                <div className="mx-1 h-4 w-px shrink-0 bg-border" aria-hidden />
            )}
            <div className="flex items-center gap-0.5">
                {group.children.map((btn) =>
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
