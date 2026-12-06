import { BubbleMenu as TiptapBubbleMenu } from "@tiptap/react/menus";
import { useTiptap, type Editor } from "@tiptap/react";
import { TextSelection, type EditorState } from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";
import { MenuDropdown } from "./menu-dropdown";
import { editorMenuConfig, type BubbleMenuScope } from "../editor.config";
import { MenuBtn } from "./menu-btn";
import { menuCommands } from "./menu-commands";

const bubbleMenuClassName =
    "z-30 flex w-max items-center rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg select-none [&_[data-slot=button].bg-background]:border-transparent [&_[data-slot=button].bg-background]:bg-transparent [&_[data-slot=button].bg-background]:shadow-none";

function showOnTextBlock(typeName: string) {
    return ({ editor, view, state, from, to, element }: {
        editor: Editor;
        view: EditorView;
        state: EditorState;
        from: number;
        to: number;
        element?: HTMLElement;
    }) => {
        const { doc, selection } = state;
        const isEmptyTextBlock = selection instanceof TextSelection && !doc.textBetween(from, to).length;
        const menuHasFocus = !!element?.contains(document.activeElement);

        if (
            editor.storage.link.open ||
            !(view.hasFocus() || menuHasFocus) ||
            selection.empty ||
            isEmptyTextBlock ||
            !editor.isEditable
        ) {
            return false;
        }

        const $from = doc.resolve(from);
        const $to = doc.resolve(to);
        return $from.parent.type.name === typeName && $from.sameParent($to);
    };
}

const shouldShowParagraph = showOnTextBlock("paragraph");
const shouldShowHeading = showOnTextBlock("heading");

function ScopedBubbleMenu({
    scope,
    pluginKey,
    shouldShow,
}: {
    scope: BubbleMenuScope;
    pluginKey: string;
    shouldShow: ReturnType<typeof showOnTextBlock>;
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
        <TiptapBubbleMenu
            editor={editor}
            pluginKey={pluginKey}
            shouldShow={shouldShow}
            data-slot="editor-bubble-menu"
            data-scope={scope}
            data-not-typeset=""
            className={bubbleMenuClassName}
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
        </TiptapBubbleMenu>
    );
}

export function BubbleMenus() {
    return (
        <>
            <ScopedBubbleMenu
                scope="paragraph-bubble"
                pluginKey="paragraphBubbleMenu"
                shouldShow={shouldShowParagraph}
            />
            <ScopedBubbleMenu
                scope="heading-bubble"
                pluginKey="headingBubbleMenu"
                shouldShow={shouldShowHeading}
            />
        </>
    );
}
