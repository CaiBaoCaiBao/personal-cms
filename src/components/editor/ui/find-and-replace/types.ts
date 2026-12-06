import type { Editor } from "@tiptap/react";
import type { useFindAndReplace } from "./use-find-and-replace";

export type FindAndReplaceControlsProps = {
    visible?: boolean;
    focusRequest?: number;
    onVisibleChange?: (visible: boolean) => void;
};

export type FindAndReplaceState = NonNullable<ReturnType<typeof useFindAndReplace>>;

export type FindAndReplaceFieldsProps = {
    editor: Editor;
    state: FindAndReplaceState;
};
