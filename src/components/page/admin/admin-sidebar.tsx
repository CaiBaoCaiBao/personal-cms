"use client";
import {
    Sidebar,
    SidebarContent
} from "@/components/ui/sidebar";
import { adminNavConfig } from "@/config/admin-nav.config";
import { SidebarNav } from "@/components/sidebar-nav";
import { AdminSidebarHeader } from "./admin-sidebar-header";

/**
 * @description 管理后台侧边栏
 */
export function AdminSidebar() {
    return (
        <Sidebar variant="floating" collapsible="icon">
            <SidebarContent>
                <AdminSidebarHeader />
                <SidebarNav appNavConfig={adminNavConfig} />
            </SidebarContent>
        </Sidebar>
    )
}