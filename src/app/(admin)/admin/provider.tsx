"use client";
import { SidebarProvider } from "@/components/ui/sidebar";
import { getClientQuery } from "@/lib/utils";
import { QueryClientProvider } from "@tanstack/react-query";

export default function Provider({
    children
}: {
    children: React.ReactNode
}) {
    const queryClient = getClientQuery();
    return (
        <QueryClientProvider client={queryClient}>
            <SidebarProvider className="h-screen">
                {children}
            </SidebarProvider>
        </QueryClientProvider>
    )
}