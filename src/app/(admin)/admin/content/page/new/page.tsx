import { NewPage } from "@/components/page/admin/page/new";
import { Header } from "@/components/page/admin/page/new/header";
import {Suspense} from "react";

export default function Page() {
    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <Header />
            <Suspense fallback={<div className="flex-1" />}>
                <NewPage />
            </Suspense>
        </div>
    )
}