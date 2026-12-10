"use client";

import { useQuery } from "@tanstack/react-query";
import { LongFormQuery } from "@/query/long-form.query";
interface Props {
    slug: string;
}

export function EditLongForm({ slug }: Props) {
    const { data } = useQuery(LongFormQuery.editItem(slug));
    if (!data) return <div>Loading...</div>;
    return (
        <div>
            {data.title}
            EditLongForm {slug}
        </div>
    )

}