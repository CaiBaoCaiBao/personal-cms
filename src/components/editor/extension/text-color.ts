import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

const colorPanelPluginKey = new PluginKey("colorPanelUi");

type ColorPanelPluginState = {
    open: boolean;
    from: number;
    to: number;
};

const TextColor = Extension.create({
    name: "textColor",

    addStorage() {
        return {
            open: false,
            from: 0,
            to: 0,
        };
    },

    addCommands() {
        return {
            openColorPanel:
                () =>
                    ({ editor, dispatch, tr }) => {
                        editor.storage.textColor.open = true;
                        editor.storage.textColor.from = tr.selection.from;
                        editor.storage.textColor.to = tr.selection.to;
                        if (!dispatch) return true;
                        dispatch(tr.setMeta("colorPanel", true));
                        return true;
                    },
            closeColorPanel:
                () =>
                    ({ editor, dispatch, tr }) => {
                        editor.storage.textColor.open = false;
                        editor.storage.textColor.from = 0;
                        editor.storage.textColor.to = 0;
                        if (!dispatch) return true;
                        dispatch(tr.setMeta("colorPanel", true));
                        return true;
                    },
        };
    },

    addProseMirrorPlugins() {
        const editor = this.editor;

        return [
            new Plugin({
                key: colorPanelPluginKey,
                state: {
                    init(): ColorPanelPluginState {
                        return { open: false, from: 0, to: 0 };
                    },
                    apply(tr, prev): ColorPanelPluginState {
                        const meta = tr.getMeta("colorPanel");
                        if (meta) {
                            return {
                                open: editor.storage.textColor.open,
                                from: editor.storage.textColor.from,
                                to: editor.storage.textColor.to,
                            };
                        }
                        if (!prev.open || !tr.docChanged) return prev;
                        const from = tr.mapping.map(prev.from);
                        const to = tr.mapping.map(prev.to);
                        editor.storage.textColor.from = from;
                        editor.storage.textColor.to = to;
                        return { open: true, from, to };
                    },
                },
                props: {
                    decorations(state) {
                        const value = colorPanelPluginKey.getState(state) as ColorPanelPluginState | undefined;
                        if (!value?.open || value.from >= value.to) return DecorationSet.empty;
                        return DecorationSet.create(state.doc, [
                            Decoration.inline(value.from, value.to, { class: "color-panel-selection" }),
                        ]);
                    },
                    handleKeyDown: (_view, event) => {
                        if (event.key !== "Escape" || !editor.storage.textColor.open) return false;
                        editor.commands.closeColorPanel();
                        return true;
                    },
                },
            }),
        ];
    },
});

export default TextColor;
