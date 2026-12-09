"use client";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getClientQuery } from "@/lib";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toast";

interface Props {
    children: React.ReactNode;
}

export default function Provider({
    children
}: Props) {
    const queryClient = getClientQuery();
    return (
        <QueryClientProvider client={queryClient}>
            <TooltipProvider>
                {children}
                <Toaster />
            </TooltipProvider>
        </QueryClientProvider>
    )
}