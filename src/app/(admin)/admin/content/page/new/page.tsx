import { NewPage } from "@/components/page/admin/page/new";
import { Header } from "@/components/page/admin/page/new/header";
import {Suspense} from "react";

export default function Page() {
    return (
        <>
            <Header />
            <Suspense fallback={<div>Loading...</div>}>
                <NewPage />
            </Suspense>
        </>
    )
}