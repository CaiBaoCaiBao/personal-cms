import type { Node as PMNode } from "@tiptap/pm/model";
import { TextSelection, type Transaction } from "@tiptap/pm/state";
import { CODE_TABS_ACTIVE_KEY } from "../constant";

export function codeTabPos(parent: PMNode, parentPos: number, index: number) {
    let pos = parentPos + 1;
    for (let i = 0; i < index; i += 1) pos += parent.child(i).nodeSize;
    return pos;
}

/** Selection inside a codeTab textblock; never on the codeTabs gap. */
export function textSelectionInCodeTab(doc: PMNode, parentPos: number, index = 0) {
    const parent = doc.nodeAt(parentPos);
    if (!parent || parent.type.name !== "codeTabs" || parent.childCount === 0) return null;
    const safeIndex = Math.max(0, Math.min(index, parent.childCount - 1));
    const $pos = doc.resolve(codeTabPos(parent, parentPos, safeIndex) + 1);
    if ($pos.parent.type.name !== "codeTab") {
        return TextSelection.near($pos, 1);
    }
    return TextSelection.create(doc, $pos.pos);
}

export function findCodeTabs(tr: Transaction) {
    const { $from } = tr.selection;
    for (let depth = $from.depth; depth > 0; depth -= 1) {
        if ($from.node(depth).type.name !== "codeTabs") continue;
        return {
            node: $from.node(depth),
            pos: $from.before(depth),
            index: $from.index(depth),
        };
    }
    return null;
}

export function applyAddCodeTab(tr: Transaction, pos: number, parent: PMNode) {
    const type = tr.doc.type.schema.nodes.codeTab;
    if (!type) return false;
    const tab = type.create({ label: "Code", language: "plaintext" });
    const insertAt = pos + parent.nodeSize - 1;
    tr.insert(insertAt, tab);
    tr.setMeta(CODE_TABS_ACTIVE_KEY, { pos, index: parent.childCount });
    const sel = textSelectionInCodeTab(tr.doc, pos, parent.childCount);
    if (sel) tr.setSelection(sel);
    return true;
}

export function applyRemoveCodeTab(tr: Transaction, pos: number, parent: PMNode, index: number) {
    if (parent.childCount <= 1) return false;
    const from = codeTabPos(parent, pos, index);
    const size = parent.child(index).nodeSize;
    tr.delete(from, from + size);
    const next = index >= parent.childCount - 1 ? index - 1 : index;
    tr.setMeta(CODE_TABS_ACTIVE_KEY, { pos, index: next });
    const sel = textSelectionInCodeTab(tr.doc, pos, next);
    if (sel) tr.setSelection(sel);
    return true;
}

export function applyCodeTabAttrs(
    tr: Transaction,
    pos: number,
    parent: PMNode,
    index: number,
    attrs: { label?: string; language?: string },
) {
    const child = parent.child(index);
    tr.setNodeMarkup(codeTabPos(parent, pos, index), undefined, {
        ...child.attrs,
        ...attrs,
    });
    return true;
}
