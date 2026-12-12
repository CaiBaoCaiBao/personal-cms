import { LongFormArchiveView } from "@/components/page/admin/long-form/archive/view";
import { QueryClient } from "@tanstack/react-query";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { LongFormQuery } from "@/query/content-recycle.query.server.ts/long-form.query.server";
import { io } from "next/cache";
import { Suspense } from "react";

interface Props {
    params: Promise<{ slug: string }>;
}

export default async function Page({ params }: Props) {
    return (
        <Suspense fallback={<>Loading...</>}>
            <Prefetch params={params} />
        </Suspense>
    );
}

async function Prefetch({ params }: Props) {
    await io();
    const { slug } = await params;
    const queryClient = new QueryClient();
    await queryClient.query(LongFormQuery.editItem(slug));

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                <LongFormArchiveView slug={slug} />
            </div>
        </HydrationBoundary>
    );
}
