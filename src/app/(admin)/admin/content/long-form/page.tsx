import { LongForm } from "@/components/page/admin/long-form";
import { LongFormHeader } from "@/components/page/admin/long-form/header";
import { io } from "next/cache";
import { Suspense } from "react";
import {
    HydrationBoundary,
    dehydrate,
    QueryClient
} from "@tanstack/react-query";
import { LongFormQuery } from "@/query/content-recycle.query.server.ts/long-form.query.server";
import Provider from "./provider";

export default function Page() {
    return (
        <Suspense fallback={<>Loading...</>}>
            <Provider>
                <LongFormHeader />
                <Prefetch />
            </Provider>
        </Suspense>
    )
}

async function Prefetch() {
    await io();
    const queryClient = new QueryClient();
    const query = {
        type: "LONGFORM" as const,
        status: "PUBLISHED" as const,
        field: "publishedAt" as const,
        order: "desc" as const,
    }
    const page = {
        pageIndex: 0,
        pageSize: 10
    }

    await queryClient.query(
        LongFormQuery.list(query, page)
    );
    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <LongForm />
        </HydrationBoundary>
    )
}
