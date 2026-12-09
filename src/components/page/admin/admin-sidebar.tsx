"use client";
import {
    Sidebar,
    SidebarContent
} from "@/components/ui/sidebar";
import { adminNavConfig } from "@/config/admin-nav.config";
import { SidebarNav } from "@/components/sidebar-nav";
import { AdminSidebarHeader } from "./admin-sidebar-header";
import { Suspense } from "react";
/**
 * @description 管理后台侧边栏
 */
export function AdminSidebar() {
    return (
        <Sidebar variant="floating" collapsible="icon">
            <SidebarContent>
                <AdminSidebarHeader />
                <Suspense fallback={<>Loading...</>}>
                    <SidebarNav appNavConfig={adminNavConfig} />
                </Suspense>
            </SidebarContent>
        </Sidebar>
    )
}