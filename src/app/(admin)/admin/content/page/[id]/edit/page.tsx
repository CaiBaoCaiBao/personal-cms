import { Suspense } from "react";
import { io } from "next/cache";
import { PageHeader } from "./header";
import { PageBody } from "./body";

interface Props {
    params: Promise<{ id: string }>
}

export default function Page({ params }: Props) {
    return (
        <>
            <PageHeader />
            <Suspense>
                <Prefetch params={params} />
            </Suspense>
        </>
    )
}

async function Prefetch({ params }: Props) {
    await io();
    const { id } = await params;

    return (
        <PageBody id={id} />
    )
}