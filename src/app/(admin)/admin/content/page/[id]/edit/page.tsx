import { EditPage } from "@/components/page/admin/page/edit";
import { Header } from "@/components/page/admin/page/edit/header";
import { Suspense } from "react";
import Provider from "./provider";
import { getPageAction } from "@/action/page.action";
import { notFound, redirect } from "next/navigation";

interface Props {
    params: Promise<{ id: string }>;
}

export default async function Page({ params }: Props) {
    const { id } = await params;
    const res = await getPageAction(id);

    if (!res.ok || !res.data) {
        notFound();
    }

    if (res.data.content.status === "archived") {
        redirect(`/admin/content/archive/page/${id}`);
    }

    return (
        <Provider
            pageId={id}
            initialData={res.data}
            className="flex min-h-0 flex-1 flex-col"
        >
            <Header />
            <Suspense fallback={<div className="flex-1" />}>
                <EditPage />
            </Suspense>
        </Provider>
    );
}
