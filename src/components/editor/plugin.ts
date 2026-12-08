import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { Plugin } from "@tiptap/pm/state";
import { CODE_TABS_ACTIVE_KEY } from "./constant";

export const codeTabsActivePlugin = new Plugin<Map<number, number>>({
    key: CODE_TABS_ACTIVE_KEY,
    state: {
        init: () => new Map(),
        apply(tr, prev) {
            const meta = tr.getMeta(CODE_TABS_ACTIVE_KEY) as
                | { pos: number; index: number }
                | undefined;
            if (!tr.docChanged && !meta) return prev;
            const next = new Map<number, number>();
            prev.forEach((index, pos) => {
                const mapped = tr.mapping.map(pos);
                const node = tr.doc.nodeAt(mapped);
                if (node?.type.name !== "codeTabs") return;
                next.set(mapped, Math.min(index, node.childCount - 1));
            });
            if (!meta) return next;
            const node = tr.doc.nodeAt(meta.pos);
            if (node?.type.name === "codeTabs") {
                next.set(meta.pos, Math.max(0, Math.min(meta.index, node.childCount - 1)));
            }
            return next;
        },
    },
    props: {
        decorations(state) {
            const indexes = CODE_TABS_ACTIVE_KEY.getState(state) ?? new Map();
            const decorations: Decoration[] = [];
            state.doc.descendants((node, pos) => {
                if (node.type.name !== "codeTabs") return;
                const active = indexes.get(pos) ?? 0;
                node.forEach((child, offset, index) => {
                    if (index === active) return;
                    const from = pos + 1 + offset;
                    decorations.push(
                        Decoration.node(from, from + child.nodeSize, {
                            class: "code-tab-hidden",
                        }),
                    );
                });
                return false;
            });
            return DecorationSet.create(state.doc, decorations);
        },
    },
})