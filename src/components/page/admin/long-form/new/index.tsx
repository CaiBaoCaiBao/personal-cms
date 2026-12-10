"use client";

import { useNewLongFormActions, useNewLongFormState } from "./context";
import { LongFormEditorShell } from "../editor-shell";

export function NewLongForm() {
    const { tocOpen } = useNewLongFormState();
    const { setTocOpen } = useNewLongFormActions();

    return (
        <LongFormEditorShell
            tocOpen={tocOpen}
            onTocOpenChange={setTocOpen}
        />
    );
}
