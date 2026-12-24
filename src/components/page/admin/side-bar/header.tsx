"use client";

import Link from "next/link";
import {
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSeparator,
    useSidebar,
} from "@/components/ui/sidebar";
import { clientEnvConfig } from "@/config/client-env.config";
import { useIsMobile } from "@/hooks/use-mobile";

export function Header() {
    const appName = clientEnvConfig.app.name;
    const initial = appName.trim().charAt(0).toUpperCase() || "A";
    const { toggleSidebar } = useSidebar();
    const isMobile = useIsMobile();

    return (
        <SidebarHeader className="gap-0 pb-0">
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton
                        size="lg"
                        tooltip={appName}
                        className="hover:bg-sidebar-accent/80"
                        render={
                            <Link
                                href="/admin"
                                onClick={isMobile ? toggleSidebar : undefined}
                            />
                        }
                    >
                        <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground shadow-sm">
                            {initial}
                        </div>
                        <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                            <span className="truncate font-semibold tracking-tight">
                                {appName}
                            </span>
                            <span className="truncate text-xs text-sidebar-foreground/55">
                                Admin
                            </span>
                        </div>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
            <SidebarSeparator className="mx-0 mt-2" />
        </SidebarHeader>
    );
}
