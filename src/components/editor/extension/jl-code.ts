import { Code } from "@tiptap/extension-code";

function isSpace(ch: string) {
    return !ch || /\s/.test(ch);
}

const JLCode = Code.extend({
    addCommands() {
        return {
            ...this.parent?.(),
            toggleCode:
                () =>
                    ({ editor, chain, state }) => {
                        // 取消：只卸 mark
                        if (editor.isActive(this.name)) {
                            return chain().focus().unsetMark(this.name).run();
                        }

                        const { from, to, empty } = state.selection;
                        if (empty) {
                            return chain().focus().setMark(this.name).run();
                        }

                        const $from = state.selection.$from;
                        const $to = state.selection.$to;

                        // 只在同一父节点内看左右字符，避免跨块误判
                        const before =
                            $from.parentOffset === 0
                                ? " "
                                : $from.parent.textBetween(
                                    $from.parentOffset - 1,
                                    $from.parentOffset,
                                );
                        const after =
                            $to.parentOffset === $to.parent.content.size
                                ? " "
                                : $to.parent.textBetween(
                                    $to.parentOffset,
                                    $to.parentOffset + 1,
                                );

                        const needBefore = !isSpace(before);
                        const needAfter = !isSpace(after);

                        let c = chain().focus();

                        // 先插后面，再插前面，避免位置错位
                        if (needAfter) c = c.insertContentAt(to, " ");
                        if (needBefore) c = c.insertContentAt(from, " ");

                        const markFrom = from + (needBefore ? 1 : 0);
                        const markTo = to + (needBefore ? 1 : 0);

                        return c
                            .setTextSelection({ from: markFrom, to: markTo })
                            .setMark(this.name)
                            .run();
                    },
        };
    },
});

export default JLCode;