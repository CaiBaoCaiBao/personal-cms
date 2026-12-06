import Link from "@tiptap/extension-link";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

const linkPanelPluginKey = new PluginKey("linkPanelUi");
const CLICK_DRAG_PX = 5;

type LinkPanelPluginState = {
    open: boolean;
    from: number;
    to: number;
};

function isLinkElement(target: EventTarget | null, root: HTMLElement) {
    if (!(target instanceof Element)) return null;
    const link = target.closest("a");
    if (!link || !root.contains(link)) return null;
    return link;
}

const LinkExtension = Link.extend({
    addStorage() {
        return {
            ...this.parent?.(),
            open: false,
            from: 0,
            to: 0,
        };
    },

    addCommands() {
        return {
            ...this.parent?.(),
            openLinkPanel:
                () =>
                    ({ editor, commands, dispatch, tr }) => {
                        if (tr.selection.empty && editor.isActive("link")) {
                            commands.extendMarkRange("link");
                        }
                        editor.storage.link.open = true;
                        editor.storage.link.from = tr.selection.from;
                        editor.storage.link.to = tr.selection.to;
                        if (!dispatch) return true;
                        dispatch(tr.setMeta("linkPanel", true));
                        return true;
                    },
            closeLinkPanel:
                () =>
                    ({ editor, dispatch, tr }) => {
                        editor.storage.link.open = false;
                        editor.storage.link.from = 0;
                        editor.storage.link.to = 0;
                        if (!dispatch) return true;
                        dispatch(tr.setMeta("linkPanel", true));
                        return true;
                    },
        };
    },

    addKeyboardShortcuts() {
        return {
            "Mod-k": () => {
                if (this.editor.storage.link.open) {
                    return this.editor.commands.closeLinkPanel();
                }
                return this.editor.commands.openLinkPanel();
            },
        };
    },

    addProseMirrorPlugins() {
        const editor = this.editor;
        let pointerDown = { x: 0, y: 0 };

        return [
            ...(this.parent?.() ?? []),
            new Plugin({
                key: linkPanelPluginKey,
                state: {
                    init(): LinkPanelPluginState {
                        return { open: false, from: 0, to: 0 };
                    },
                    apply(tr, prev): LinkPanelPluginState {
                        const meta = tr.getMeta("linkPanel");
                        if (meta) {
                            return {
                                open: editor.storage.link.open,
                                from: editor.storage.link.from,
                                to: editor.storage.link.to,
                            };
                        }
                        if (!prev.open || !tr.docChanged) return prev;
                        return {
                            ...prev,
                            from: tr.mapping.map(prev.from),
                            to: tr.mapping.map(prev.to),
                        };
                    },
                },
                props: {
                    decorations(state) {
                        const value = linkPanelPluginKey.getState(state) as LinkPanelPluginState | undefined;
                        if (!value?.open || value.from >= value.to) return DecorationSet.empty;
                        return DecorationSet.create(state.doc, [
                            Decoration.inline(value.from, value.to, { class: "link-panel-selection" }),
                        ]);
                    },
                    handleKeyDown: (_view, event) => {
                        if (event.key !== "Escape" || !editor.storage.link.open) return false;
                        editor.commands.closeLinkPanel();
                        return true;
                    },
                    handleDOMEvents: {
                        mousedown: (_view, event) => {
                            pointerDown = { x: event.clientX, y: event.clientY };
                            return false;
                        },
                    },
                    handleClick: (view, pos, event) => {
                        if (!editor.isEditable || event.button !== 0) return false;
                        const link = isLinkElement(event.target, view.dom);
                        if (!link) return false;

                        const href = link.getAttribute("href");
                        if ((event.metaKey || event.ctrlKey) && href) {
                            window.open(href, "_blank", "noopener,noreferrer");
                            return true;
                        }

                        const dx = event.clientX - pointerDown.x;
                        const dy = event.clientY - pointerDown.y;
                        if (dx * dx + dy * dy > CLICK_DRAG_PX * CLICK_DRAG_PX) {
                            return false;
                        }

                        const { empty } = editor.state.selection;
                        if (!empty && editor.isActive("link")) {
                            if (editor.storage.link.open) editor.commands.closeLinkPanel();
                            return false;
                        }

                        editor.chain().setTextSelection(pos).extendMarkRange("link").openLinkPanel().run();
                        return true;
                    },
                },
            }),
        ];
    },
});

export default LinkExtension;
