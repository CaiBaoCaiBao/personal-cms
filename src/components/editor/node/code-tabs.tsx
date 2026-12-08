import { mergeAttributes, Node } from "@tiptap/core";
import { Fragment, type ResolvedPos } from "@tiptap/pm/model";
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

function isEmptyRootTextblock($from: ResolvedPos) {
    return (
        $from.depth === 1
        && $from.parent.content.size === 0
        && ($from.parent.type.name === "paragraph" || $from.parent.type.name === "heading")
    );
}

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
                const paragraphType = state.schema.nodes.paragraph;
                if (!tabType || !tabsType || !paragraphType) return false;

                const tab = tabType.create({ label: "Code", language: "plaintext" });
                const block = tabsType.create(null, tab);
                const { $from } = tr.selection;

                let insertPos: number;
                if (isEmptyRootTextblock($from)) {
                    const start = $from.before(1);
                    if (!tr.doc.canReplace($from.index(0), $from.index(0) + 1, Fragment.from(block))) {
                        return false;
                    }
                    if (!dispatch) return true;
                    tr.replaceWith(start, start + $from.parent.nodeSize, block);
                    insertPos = start;
                } else {
                    insertPos = $from.depth === 0 ? $from.pos : $from.after(1);
                    if (!dispatch) return true;
                    tr.insert(insertPos, block);
                }

                // Keep a textblock after isolating codeTabs so GapCursor / doc gaps don't eat selection.
                const after = insertPos + block.nodeSize;
                if (after >= tr.doc.content.size) {
                    tr.insert(after, paragraphType.create());
                }

                const sel = textSelectionInCodeTab(tr.doc, insertPos, 0);
                if (!sel) return false;
                tr.setSelection(sel);
                dispatch(tr);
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
