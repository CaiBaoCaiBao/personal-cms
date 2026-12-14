import { AdminPage } from "@/components/page/admin/page";
import { Suspense } from "react";
import type { Metadata } from 'next';
import { Header } from "@/components/page/admin/page/header";

interface Props {
    searchParams: Promise<{ search: string }>
}

export default function Page({ searchParams }: Props) {
    return (
        <>
            <Header />
            <Suspense fallback={<div>Loading...</div>}>
                <Prefetch
                    searchParams={searchParams}
                />
            </Suspense>
        </>
    )
}

async function Prefetch({ searchParams }: Props) {
    const filters = await searchParams;
    return (
        <AdminPage />
    )
}