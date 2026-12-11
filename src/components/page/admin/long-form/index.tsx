"use client";
import { LongFormListVO } from "@/type/content.type";
import { useQuery } from "@tanstack/react-query";
import { LongFormQuery } from "@/query/long-form.query";
import Link from "next/link";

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
    if (!data) return <div>Loading...</div>;

    const list = data.list;
    const total = data.total;
    return (
        <>
            {list.map((item, itemIndex) => {
                return (
                    <Link href={`/admin/content/long-form/edit/${item.slug}`} key={item.id}>
                        <p>{itemIndex + 1}</p>
                        <p>{item.title}</p>
                    </Link>
                )
            })}
        </>
    )
}