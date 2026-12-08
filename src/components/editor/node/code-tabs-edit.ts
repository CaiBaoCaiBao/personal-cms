import type { Node as PMNode } from "@tiptap/pm/model";
import { Selection, TextSelection, type Transaction } from "@tiptap/pm/state";
import { CODE_TABS_ACTIVE_KEY } from "../constant";

export function codeTabPos(parent: PMNode, parentPos: number, index: number) {
    let pos = parentPos + 1;
    for (let i = 0; i < index; i += 1) pos += parent.child(i).nodeSize;
    return pos;
}

/** Only create TextSelection when the resolved parent is a textblock. */
export function safeTextSelection(doc: PMNode, pos: number, bias: 1 | -1 = 1) {
    const clamped = Math.max(0, Math.min(pos, doc.content.size));
    const $pos = doc.resolve(clamped);
    if ($pos.parent.isTextblock) {
        return TextSelection.create(doc, $pos.pos);
    }
    const found =
        Selection.findFrom($pos, bias, true)
        ?? Selection.findFrom($pos, -bias as 1 | -1, true);
    return found instanceof TextSelection ? found : null;
}

/** Selection inside a codeTab textblock; never on the codeTabs / doc gap. */
export function textSelectionInCodeTab(doc: PMNode, parentPos: number, index = 0) {
    const parent = doc.nodeAt(parentPos);
    if (!parent || parent.type.name !== "codeTabs" || parent.childCount === 0) return null;
    const safeIndex = Math.max(0, Math.min(index, parent.childCount - 1));
    return safeTextSelection(doc, codeTabPos(parent, parentPos, safeIndex) + 1, 1);
}

/**
 * Move selection out of codeTabs. Inserts a paragraph at the boundary when there
 * is no adjacent textblock (avoids TextSelection on doc / isolating gaps).
 */
export function applyLeaveCodeTabs(
    tr: Transaction,
    boundary: number,
    direction: "forward" | "backward",
) {
    const bias: 1 | -1 = direction === "forward" ? 1 : -1;
    const paragraphType = tr.doc.type.schema.nodes.paragraph;
    if (!paragraphType) return false;

    const probe = direction === "forward"
        ? Math.min(boundary, tr.doc.content.size)
        : Math.max(boundary - 1, 0);

    let sel = safeTextSelection(tr.doc, probe, bias);
    if (sel && sel.$from.parent.type.name !== "codeTab") {
        tr.setSelection(sel);
        return true;
    }

    // No usable neighbor textblock (or only another codeTab) — insert a paragraph.
    const insertAt = Math.max(0, Math.min(boundary, tr.doc.content.size));
    tr.insert(insertAt, paragraphType.create());
    sel = safeTextSelection(tr.doc, insertAt + 1, 1);
    if (!sel) return false;
    tr.setSelection(sel);
    return true;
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
