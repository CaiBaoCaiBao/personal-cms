import { Extension } from "@tiptap/core";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Mapping } from "@tiptap/pm/transform";

const taskCheckCascadeKey = new PluginKey("taskCheckCascade");

function forEachDirectChildTaskItem(
    parentPos: number,
    parentNode: ProseMirrorNode,
    fn: (item: ProseMirrorNode, pos: number) => void,
) {
    parentNode.forEach((child, offset) => {
        if (child.type.name !== "taskList") return;
        const listPos = parentPos + 1 + offset;
        child.forEach((item, itemOffset) => {
            if (item.type.name !== "taskItem") return;
            fn(item, listPos + 1 + itemOffset);
        });
    });
}

const TaskCheckCascade = Extension.create({
    name: "taskCheckCascade",

    addProseMirrorPlugins() {
        return [
            new Plugin({
                key: taskCheckCascadeKey,
                appendTransaction(transactions, oldState, newState) {
                    if (transactions.some((transaction) => transaction.getMeta(taskCheckCascadeKey))) {
                        return null;
                    }
                    if (!transactions.some((transaction) => transaction.docChanged)) return null;

                    const type = newState.schema.nodes.taskItem;
                    if (!type) return null;

                    const mapping = new Mapping();
                    for (const transaction of transactions) {
                        mapping.appendMapping(transaction.mapping);
                    }

                    const next = newState.tr;
                    let changed = false;

                    const setChecked = (pos: number, node: ProseMirrorNode, checked: boolean) => {
                        if (Boolean(node.attrs.checked) === checked) return;
                        next.setNodeMarkup(pos, undefined, { ...node.attrs, checked });
                        changed = true;
                    };

                    const userChanged: { pos: number }[] = [];

                    oldState.doc.descendants((node, pos) => {
                        if (node.type.name !== "taskItem") return;

                        const mapped = mapping.map(pos);
                        const current = newState.doc.nodeAt(mapped);
                        if (!current || current.type !== type) return;
                        if (Boolean(node.attrs.checked) === Boolean(current.attrs.checked)) return;

                        const checked = Boolean(current.attrs.checked);
                        userChanged.push({ pos: mapped });

                        const from = mapped + 1;
                        const to = mapped + current.nodeSize - 1;
                        newState.doc.nodesBetween(from, to, (child, childPos) => {
                            if (childPos === mapped) return;
                            if (child.type !== type) return;
                            setChecked(childPos, child, checked);
                        });
                    });

                    if (userChanged.length === 0) return null;

                    const ancestorPos = new Set<number>();
                    for (const { pos } of userChanged) {
                        const $pos = next.doc.resolve(pos);
                        for (let depth = $pos.depth; depth >= 1; depth -= 1) {
                            if ($pos.node(depth).type.name !== "taskItem") continue;
                            const parentPos = $pos.before(depth);
                            if (parentPos !== pos) ancestorPos.add(parentPos);
                        }
                    }

                    for (const parentPos of [...ancestorPos].sort((a, b) => b - a)) {
                        const parent = next.doc.nodeAt(parentPos);
                        if (!parent || parent.type !== type) continue;

                        let childCount = 0;
                        let allChecked = true;
                        forEachDirectChildTaskItem(parentPos, parent, (_item, childPos) => {
                            childCount += 1;
                            if (!next.doc.nodeAt(childPos)?.attrs.checked) allChecked = false;
                        });
                        if (childCount === 0) continue;
                        setChecked(parentPos, parent, allChecked);
                    }

                    return changed ? next.setMeta(taskCheckCascadeKey, true) : null;
                },
            }),
        ];
    },
});

export default TaskCheckCascade;
