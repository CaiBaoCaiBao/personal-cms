import { findChildren } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { editorLowlight } from "../lowlight";

type HighlightNode = {
    text: string;
    classes: string[];
};

function parseNodes(nodes: any[], className: string[] = []): HighlightNode[] {
    return nodes.flatMap((node) => {
        const classes = [
            ...className,
            ...(node.properties?.className ? node.properties.className : []),
        ];
        if (node.children) return parseNodes(node.children, classes);
        return [{
            text: node.value ?? "",
            classes,
        }];
    });
}

function getHighlightNodes(result: any) {
    return result.value || result.children || [];
}

function getDecorations(doc: ProseMirrorNode, name: string) {
    const decorations: Decoration[] = [];
    const languages = editorLowlight.listLanguages();

    findChildren(doc, (node) => node.type.name === name).forEach((block) => {
        const language = String(block.node.attrs.language ?? "");
        if (!language || language === "plaintext") return;

        let from = block.pos + 1;
        const nodes = languages.includes(language) || editorLowlight.registered(language)
            ? getHighlightNodes(editorLowlight.highlight(language, block.node.textContent))
            : getHighlightNodes(editorLowlight.highlightAuto(block.node.textContent));

        parseNodes(nodes).forEach((node) => {
            const to = from + node.text.length;
            if (node.classes.length) {
                decorations.push(
                    Decoration.inline(from, to, { class: node.classes.join(" ") }),
                );
            }
            from = to;
        });
    });

    return DecorationSet.create(doc, decorations);
}

export function createCodeTabHighlightPlugin(name = "codeTab") {
    const key = new PluginKey(`codeTabLowlight:${name}`);

    const plugin: Plugin<DecorationSet> = new Plugin({
        key,
        state: {
            init: (_, { doc }) => getDecorations(doc, name),
            apply(transaction, decorationSet, oldState, newState) {
                if (!transaction.docChanged) return decorationSet;

                const oldNodeName = oldState.selection.$head.parent.type.name;
                const newNodeName = newState.selection.$head.parent.type.name;
                const oldNodes = findChildren(oldState.doc, (node) => node.type.name === name);
                const newNodes = findChildren(newState.doc, (node) => node.type.name === name);

                const touched = [oldNodeName, newNodeName].includes(name)
                    || newNodes.length !== oldNodes.length
                    || transaction.steps.some((step) => {
                        const from = (step as { from?: number }).from;
                        const to = (step as { to?: number }).to;
                        if (from == null || to == null) return false;
                        return oldNodes.some((node) => (
                            node.pos >= from && node.pos + node.node.nodeSize <= to
                        ));
                    })
                    || oldNodes.some((oldNode, index) => {
                        const next = newNodes[index];
                        return !next
                            || oldNode.node.attrs.language !== next.node.attrs.language
                            || oldNode.node.textContent !== next.node.textContent;
                    });

                if (touched) return getDecorations(transaction.doc, name);
                return decorationSet.map(transaction.mapping, transaction.doc);
            },
        },
        props: {
            decorations(state) {
                return key.getState(state);
            },
        },
    });

    return plugin;
}
