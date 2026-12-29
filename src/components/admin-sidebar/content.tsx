"use client";
import {
    useSidebar,
    SidebarContent,
    SidebarGroup,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarMenuSub,
    SidebarMenuSubItem,
    SidebarMenuSubButton
} from "@/components/ui/sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Book,
    FileText,
    Archive,
    ScrollText,
    Trash2,
    Settings,
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

export function Content() {
    const route = usePathname();
    const { toggleSidebar } = useSidebar();
    const isMobile = useIsMobile();
    return (
        <SidebarContent>
            <SidebarGroup>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            isActive={route === "/admin"}
                            render={
                                <Link
                                    href="/admin"
                                    onClick={isMobile ? toggleSidebar : undefined}
                                />
                            }
                            tooltip="Admin Dashboard"
                        >
                            <LayoutDashboard /> Admin Dashboard
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            tooltip="Admin Content"
                            isActive={route.startsWith("/admin/content")}
                        >
                            <Book /> Admin Content
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuSub>
                        <SidebarMenuSubItem>
                            <SidebarMenuSubButton
                                isActive={route.startsWith("/admin/content/long-form")}
                                render={
                                    <Link
                                        href="/admin/content/long-form"
                                        onClick={isMobile ? toggleSidebar : undefined}
                                    />
                                }
                            >
                                <ScrollText /> Long Form
                            </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                            <SidebarMenuSubButton
                                isActive={route.startsWith("/admin/content/page")}
                                render={
                                    <Link
                                        href="/admin/content/page"
                                        onClick={isMobile ? toggleSidebar : undefined}
                                    />
                                }
                            >
                                <FileText /> Page
                            </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                            <SidebarMenuSubButton
                                isActive={route.startsWith("/admin/content/archive")}
                                render={
                                    <Link
                                        href="/admin/content/archive"
                                        onClick={isMobile ? toggleSidebar : undefined}
                                    />
                                }
                            >
                                <Archive /> Archive
                            </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                            <SidebarMenuSubButton
                                isActive={route.startsWith("/admin/content/recycle-bin")}
                                render={
                                    <Link
                                        href="/admin/content/recycle-bin"
                                        onClick={isMobile ? toggleSidebar : undefined}
                                    />
                                }
                            >
                                <Trash2 /> Recycle Bin
                            </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                    </SidebarMenuSub>
                </SidebarMenu>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            isActive={route === "/admin/setting"}
                            render={
                                <Link
                                    href="/admin/setting"
                                    onClick={isMobile ? toggleSidebar : undefined}
                                />
                            }
                            tooltip="Setting"
                        >
                            <Settings /> Setting
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarGroup>
        </SidebarContent>
    )
}
