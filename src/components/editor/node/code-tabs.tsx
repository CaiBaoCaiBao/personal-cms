import { mergeAttributes, Node } from "@tiptap/core";
import { Fragment } from "@tiptap/pm/model";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { codeTabsActivePlugin } from "../plugin";
import { CodeTabsView } from "../view/code-tabs-view";
import {
    applyAddCodeTab,
    applyCodeTabAttrs,
    applyRemoveCodeTab,
    findCodeTabs,
    textSelectionInCodeTab,
} from "./code-tabs-edit";

const CodeTabs = Node.create({
    name: "codeTabs",
    group: "block",
    content: "codeTab+",
    defining: true,
    isolating: true,
    parseHTML() {
        return [{ tag: 'div[data-type="code-tabs"]' }];
    },
    renderHTML({ HTMLAttributes }) {
        return ['div', mergeAttributes(HTMLAttributes, { "data-type": "code-tabs" }), 0];
    },
    addCommands() {
        return {
            insertCodeTabs: () => ({ tr, state, dispatch }) => {
                const tabType = state.schema.nodes.codeTab;
                const tabsType = state.schema.nodes.codeTabs;
                if (!tabType || !tabsType) return false;

                const tab = tabType.create({ label: "Code", language: "plaintext" });
                const block = tabsType.create(null, tab);
                const { $from } = tr.selection;
                const replacesEmptyParagraph = $from.parent.type.name === "paragraph"
                    && $from.parent.content.size === 0
                    && $from.depth === 1;

                if (replacesEmptyParagraph) {
                    const start = $from.before(1);
                    if (!tr.doc.canReplace($from.index(0), $from.index(0) + 1, Fragment.from(block))) {
                        return false;
                    }
                    if (dispatch) {
                        tr.replaceWith(start, start + $from.parent.nodeSize, block);
                        const sel = textSelectionInCodeTab(tr.doc, start, 0);
                        if (sel) tr.setSelection(sel);
                        dispatch(tr);
                    }
                    return true;
                }

                // Block insert after the current top-level node (avoids TipTap insertContent selection bug).
                const insertPos = $from.depth === 0 ? $from.pos : $from.after(1);
                if (dispatch) {
                    tr.insert(insertPos, block);
                    const sel = textSelectionInCodeTab(tr.doc, insertPos, 0);
                    if (sel) tr.setSelection(sel);
                    dispatch(tr);
                }
                return true;
            },
            addCodeTab: () => ({ tr, dispatch }) => {
                const found = findCodeTabs(tr);
                if (!found) return false;
                if (dispatch) {
                    applyAddCodeTab(tr, found.pos, found.node);
                    dispatch(tr);
                }
                return true;
            },
            removeCodeTab: () => ({ tr, dispatch }) => {
                const found = findCodeTabs(tr);
                if (!found) return false;
                if (!applyRemoveCodeTab(tr, found.pos, found.node, found.index)) return false;
                dispatch?.(tr);
                return true;
            },
            setCodeTabLabel: (label) => ({ tr, dispatch }) => {
                const found = findCodeTabs(tr);
                if (!found) return false;
                if (dispatch) {
                    applyCodeTabAttrs(tr, found.pos, found.node, found.index, { label });
                    dispatch(tr);
                }
                return true;
            },
            setCodeTabLanguage: (language) => ({ tr, dispatch }) => {
                const found = findCodeTabs(tr);
                if (!found) return false;
                if (dispatch) {
                    applyCodeTabAttrs(tr, found.pos, found.node, found.index, { language });
                    dispatch(tr);
                }
                return true;
            },
        };
    },
    addNodeView() {
        return ReactNodeViewRenderer(CodeTabsView)
    },
    addProseMirrorPlugins() {
        return [codeTabsActivePlugin];
    }
});

export default CodeTabs;
