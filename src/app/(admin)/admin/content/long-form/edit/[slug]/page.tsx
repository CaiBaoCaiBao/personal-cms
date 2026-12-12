import { EditLongForm } from "@/components/page/admin/long-form/edit";
import { EditLongFormHeader } from "@/components/page/admin/long-form/edit/header";
import { QueryClient } from "@tanstack/react-query";
import { HydrationBoundary } from "@tanstack/react-query";
import { dehydrate } from "@tanstack/react-query";
import { LongFormQuery } from "@/query/content-recycle.query.server.ts/long-form.query.server";
import { io } from "next/cache";
import { Suspense } from "react";
import Provider from "./provider";

interface Props {
    params: Promise<{ slug: string }>;
}

export default async function Page({ params }: Props) {
    return (
        <Suspense fallback={<>Loading...</>}>
            <Prefetch params={params} />
        </Suspense>
    )
}

async function Prefetch({ params }: Props) {
    await io();
    const { slug } = await params;
    const queryClient = new QueryClient();
    await queryClient.query(LongFormQuery.editItem(slug));

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <Provider slug={slug}>
                <EditLongFormHeader />
                <EditLongForm slug={slug} />
            </Provider>
        </HydrationBoundary>
    );
}
