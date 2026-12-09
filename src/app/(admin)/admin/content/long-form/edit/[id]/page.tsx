import { EditLongForm } from "@/components/page/admin/long-form/edit";
import { EditLongFormHeader } from "@/components/page/admin/long-form/edit/header";
import { QueryClient } from "@tanstack/react-query";
import { HydrationBoundary } from "@tanstack/react-query";
import { dehydrate } from "@tanstack/react-query";
import { LongFormQuery } from "@/query/long-form.query";
import { io } from "next/cache";
import { Suspense } from "react";

interface Props {
    params: Promise<{ id: string }>;
}

export default async function Page({ params }: Props) {
    return (<>
        <EditLongFormHeader />
        <Suspense fallback={<>Loading...</>}>
            <Prefetch params={params} />
        </Suspense>
    </>)
}

async function Prefetch({ params }: Props) {
    await io();
    const { id } = await params;
    const queryClient = new QueryClient();
    // await queryClient.query(
    //     LongFormQuery.get(id)
    // );
    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            {id}
            <EditLongForm />
        </HydrationBoundary>
    )
}