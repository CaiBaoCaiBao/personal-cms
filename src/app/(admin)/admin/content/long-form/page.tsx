import { LongForm } from "@/components/page/admin/long-form";
import { LongFormHeader } from "@/components/page/admin/long-form/header";
import { io } from "next/cache";
import { Suspense } from "react";
import {
    HydrationBoundary,
    dehydrate,
    QueryClient
} from "@tanstack/react-query";
import { LongFormQuery } from "@/query/long-form.query";

export default async function Page() {
    const query = {
        type: "LONGFORM" as const,
        status: "DRAFT" as const
    }
    const page = {
        pageIndex: 0,
        pageSize: 10
    }
    const queryClient = new QueryClient();
    const initialData = await queryClient.query(
        LongFormQuery.list(query, page)
    );
    return (
        <>
            <LongFormHeader />
            <LongForm initialData={initialData} />
        </>
    )
}