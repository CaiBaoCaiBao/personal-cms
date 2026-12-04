import { FloatingMenu as TiptapFloatingMenu } from "@tiptap/react/menus";
import { useTiptap, type Editor } from "@tiptap/react";
import type { EditorState } from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";
import { MenuDropdown } from "./menu-dropdown";
import { editorMenuConfig, type FloatingMenuScope } from "../editor.config";
import { MenuBtn } from "./menu-btn";
import { menuCommands } from "./menu-commands";

const floatingMenuClassName =
    "z-30 flex w-max items-center rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg select-none [&_[data-slot=button].bg-background]:border-transparent [&_[data-slot=button].bg-background]:bg-transparent [&_[data-slot=button].bg-background]:shadow-none";

function isEmptyRootBlock(state: EditorState, typeName: string) {
    const { empty, $anchor } = state.selection;
    const parent = $anchor.parent;

    return (
        empty &&
        $anchor.depth === 1 &&
        parent.type.name === typeName &&
        parent.isTextblock &&
        !parent.type.spec.code &&
        parent.childCount === 0 &&
        parent.textContent.length === 0
    );
}

function showOnEmptyBlock(typeName: string) {
    return ({ editor, view, state }: {
        editor: Editor;
        view: EditorView;
        state: EditorState;
    }) => editor.isEditable && view.hasFocus() && isEmptyRootBlock(state, typeName);
}

const shouldShowParagraph = showOnEmptyBlock("paragraph");
const shouldShowHeading = showOnEmptyBlock("heading");

function ScopedFloatingMenu({
    scope,
    pluginKey,
    shouldShow,
}: {
    scope: FloatingMenuScope;
    pluginKey: string;
    shouldShow: ReturnType<typeof showOnEmptyBlock>;
}) {
    const { editor } = useTiptap();
    const groups = editorMenuConfig
        .map((group) => ({
            ...group,
            children: group.children.filter((btn) => btn.scope.includes(scope)),
        }))
        .filter((group) => group.children.length > 0);

    if (groups.length === 0) return null;

    return (
        <TiptapFloatingMenu
            editor={editor}
            pluginKey={pluginKey}
            shouldShow={shouldShow}
            options={{
                placement: "top-start",
                offset: 8,
                flip: {
                    fallbackPlacements: ["bottom-start"],
                },
            }}
            data-slot="editor-floating-menu"
            data-scope={scope}
            data-not-typeset=""
            className={floatingMenuClassName}
        >
            {groups.map((group, index) => (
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
            ))}
        </TiptapFloatingMenu>
    );
}

export function FloatingMenus() {
    return (
        <>
            <ScopedFloatingMenu
                scope="paragraph-floating"
                pluginKey="paragraphFloatingMenu"
                shouldShow={shouldShowParagraph}
            />
            <ScopedFloatingMenu
                scope="heading-floating"
                pluginKey="headingFloatingMenu"
                shouldShow={shouldShowHeading}
            />
        </>
    );
}
