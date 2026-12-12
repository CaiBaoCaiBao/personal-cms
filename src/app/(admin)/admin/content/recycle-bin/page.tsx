import { io } from "next/cache";
import { Suspense } from "react";
import {
    HydrationBoundary,
    dehydrate,
    QueryClient
} from "@tanstack/react-query";

export default function Page() {
    return (
        <div>
            <h1>Recycle Bin</h1>
        </div>
    )
}

async function Prefetch() {
    await io();
    const queryClient = new QueryClient();
    
}