"use client";
import { LongFormListVO } from "@/type/content.type";
import { useQuery } from "@tanstack/react-query";
import { LongFormQuery } from "@/query/long-form.query";

interface Props {
    initialData: {
        list: LongFormListVO[]
        total: number
    } | undefined,
}

export function LongForm() {
    const query = {
        type: "LONGFORM" as const,
        status: "DRAFT" as const
    }
    const page = {
        pageIndex: 0,
        pageSize: 10
    }
    const { data } = useQuery(LongFormQuery.list(query, page));
    console.log(data)
    return (<>
        LongForm
    </>)
}