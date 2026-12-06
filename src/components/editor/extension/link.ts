import Link from "@tiptap/extension-link";
import { Plugin, PluginKey } from "@tiptap/pm/state";

const linkPanelPluginKey = new PluginKey("linkPanelUi");
const CLICK_DRAG_PX = 5;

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
        };
    },

    addCommands() {
        return {
            ...this.parent?.(),
            openLinkPanel:
                () =>
                    ({ editor, commands, dispatch, tr }) => {
                        if (editor.state.selection.empty && editor.isActive("link")) {
                            commands.extendMarkRange("link");
                        }
                        if (!dispatch) return true;
                        editor.storage.link.open = true;
                        dispatch(tr.setMeta("linkPanel", true));
                        return true;
                    },
            closeLinkPanel:
                () =>
                    ({ editor, dispatch, tr }) => {
                        if (!dispatch) return true;
                        editor.storage.link.open = false;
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
                props: {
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
