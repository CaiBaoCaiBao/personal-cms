import { useEditorState, Editor } from "@tiptap/react";

export function useFindAndReplace(editor: Editor) {
    const state = useEditorState({
        editor,
        selector: (context) => {
            if (!context.editor) return null;
            const findAndReplace = context.editor.storage.findAndReplace;
            const current = findAndReplace.currentIndex == null
                ? null
                : findAndReplace.results[findAndReplace.currentIndex];
            return ({
                searchTerm: findAndReplace.searchTerm,
                replaceTerm: findAndReplace.replaceTerm,
                caseSensitive: findAndReplace.caseSensitive,
                useRegex: findAndReplace.useRegex,
                wholeWord: findAndReplace.wholeWord,
                resultCount: findAndReplace.results.length,
                currentIndex: findAndReplace.currentIndex,
                currentFrom: current?.from ?? null,
                currentTo: current?.to ?? null,
            })
        }
    });

    if (!state) return null;

    const resultLabel =
        state.resultCount === 0
            ? "No results"
            : `${(state.currentIndex ?? 0) + 1} of ${state.resultCount}`;

    return { ...state, resultLabel };
}