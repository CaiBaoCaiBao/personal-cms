"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import { StopRootLenis } from "@/components/lenis/stop-root-lenis";

export default function Provider({ children }: { children: React.ReactNode }) {
    return (
        <StopRootLenis>
            <SidebarProvider className="h-svh overflow-hidden">
                {children}
            </SidebarProvider>
        </StopRootLenis>
    )
}