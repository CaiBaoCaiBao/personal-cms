"use client";

import { useQuery } from "@tanstack/react-query";
import { LongFormQuery } from "@/query/long-form.query";
import { useEditLongFormActions, useEditLongFormState } from "./context";
import { LongFormEditorShell } from "../editor-shell";

interface Props {
    slug: string;
}

export function EditLongForm({ slug }: Props) {
    const { data, isError, error } = useQuery(LongFormQuery.editItem(slug));
    const { tocOpen } = useEditLongFormState();
    const { setTocOpen } = useEditLongFormActions();

    if (!data && isError) {
        return <div role="alert">Failed to load content: {error.message}</div>;
    }
    if (!data) return <div role="status">Loading...</div>;

    return (<>
        <LongFormEditorShell
            tocOpen={tocOpen}
            onTocOpenChange={setTocOpen}
            content={data.body}
        />
    </>);
}
