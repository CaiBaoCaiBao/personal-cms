"use client";

import { FindAndReplacePanel } from "./panel";
import { ReplaceField } from "./replace-field";
import { SearchField } from "./search-field";
import { useFindPanel } from "./use-find-panel";
import type { FindAndReplaceControlsProps } from "./types";

export function FindAndReplaceControls(props: FindAndReplaceControlsProps) {
    const {
        editor,
        state,
        visible,
        replaceOpen,
        setReplaceOpen,
        searchRef,
        searchRowRef,
        panelRef,
        closePanel,
    } = useFindPanel(props);

    if (!visible || !editor || !state) return null;

    return (
        <FindAndReplacePanel
            panelRef={panelRef}
            replaceOpen={replaceOpen}
            onToggleReplace={() => setReplaceOpen((current) => !current)}
            onClose={closePanel}
        >
            <SearchField
                editor={editor}
                state={state}
                searchRef={searchRef}
                searchRowRef={searchRowRef}
            />
            <ReplaceField
                editor={editor}
                state={state}
                open={replaceOpen}
                onOpenChange={setReplaceOpen}
            />
        </FindAndReplacePanel>
    );
}
