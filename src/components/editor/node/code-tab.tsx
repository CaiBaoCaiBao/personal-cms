import { mergeAttributes, Node, type Editor } from "@tiptap/core";
import { applyLeaveCodeTabs, findCodeTabs, safeTextSelection } from "./code-tabs-edit";
import { createCodeTabHighlightPlugin } from "./code-tab-highlight";

function codeTabsDepth(editor: Editor) {
    const { $from } = editor.state.selection;
    for (let depth = $from.depth; depth > 0; depth -= 1) {
        if ($from.node(depth).type.name === "codeTabs") return depth;
    }
    return null;
}

function leaveCodeTabs(editor: Editor, direction: "forward" | "backward") {
    const depth = codeTabsDepth(editor);
    if (depth == null) return false;
    const { $from } = editor.state.selection;
    const boundary = direction === "forward" ? $from.after(depth) : $from.before(depth);

    return editor.commands.command(({ tr, dispatch }) => {
        if (!applyLeaveCodeTabs(tr, boundary, direction)) return false;
        dispatch?.(tr);
        return true;
    });
}

function dedentCodeLine(editor: Editor) {
    const { $from } = editor.state.selection;
    const text = $from.parent.textContent;
    const offset = $from.parentOffset;
    const lineStart = offset === 0 ? 0 : text.lastIndexOf("\n", offset - 1) + 1;
    const lineEndIndex = text.indexOf("\n", offset);
    const line = text.slice(lineStart, lineEndIndex === -1 ? undefined : lineEndIndex);
    if (!line.startsWith("  ")) return true;
    const from = $from.start() + lineStart;
    return editor.commands.deleteRange({ from, to: from + 2 });
}

const CodeTab = Node.create({
    name: "codeTab",
    content: "text*",
    marks: "",
    code: true,
    defining: true,
    isolating: true,
    whitespace: "pre",

    addAttributes() {
        return {
            label: {
                default: "Code",
                parseHTML: (element) => element.getAttribute("data-label"),
                renderHTML: (attributes) => ({ "data-label": attributes.label }),
            },
            language: {
                default: "plaintext",
                parseHTML: (element) => element.getAttribute("data-language"),
                renderHTML: (attributes) => ({ "data-language": attributes.language }),
            },
        };
    },

    addKeyboardShortcuts() {
        return {
            Tab: () => {
                if (!this.editor.isActive(this.name)) return false;
                return this.editor.commands.insertContent("  ");
            },
            "Shift-Tab": () => {
                if (!this.editor.isActive(this.name)) return false;
                return dedentCodeLine(this.editor);
            },
            "Mod-Enter": () => {
                if (!this.editor.isActive("codeTabs")) return false;
                return leaveCodeTabs(this.editor, "forward");
            },
            Backspace: () => {
                if (!this.editor.isActive(this.name)) return false;
                const { empty, $from } = this.editor.state.selection;
                if (!empty || $from.parentOffset !== 0 || $from.parent.textContent.length > 0) return false;
                const found = findCodeTabs(this.editor.state.tr);
                if (!found || found.node.childCount !== 1) return false;
                const paragraph = this.editor.schema.nodes.paragraph?.create();
                if (!paragraph) return false;
                return this.editor.commands.command(({ tr, dispatch }) => {
                    tr.replaceWith(found.pos, found.pos + found.node.nodeSize, paragraph);
                    const sel = safeTextSelection(tr.doc, found.pos + 1, 1);
                    if (!sel) return false;
                    tr.setSelection(sel);
                    dispatch?.(tr);
                    return true;
                });
            },
            ArrowDown: () => {
                if (!this.editor.isActive(this.name)) return false;
                const { empty, $from } = this.editor.state.selection;
                if (!empty || $from.parentOffset !== $from.parent.content.size) return false;
                return leaveCodeTabs(this.editor, "forward");
            },
            ArrowUp: () => {
                if (!this.editor.isActive(this.name)) return false;
                const { empty, $from } = this.editor.state.selection;
                if (!empty || $from.parentOffset !== 0) return false;
                return leaveCodeTabs(this.editor, "backward");
            },
        };
    },
    addProseMirrorPlugins() {
        return [createCodeTabHighlightPlugin(this.name)];
    },

    parseHTML() {
        return [{
            tag: 'pre[data-type="code-tab"]',
            preserveWhitespace: "full",
        }];
    },
    renderHTML({ HTMLAttributes }) {
        return [
            "pre",
            mergeAttributes(HTMLAttributes, { "data-type": "code-tab" }),
            ["code", 0],
        ];
    },
});

export default CodeTab;
