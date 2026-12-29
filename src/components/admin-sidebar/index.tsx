import { Sidebar } from "@/components/ui/sidebar";
import { Header } from "./header";
import { Content } from "./content";
import { Suspense } from "react";
import { SideBarFooter } from "./footer";

export function AdminSidebar() {
    return (
        <Sidebar variant="floating" collapsible="icon">
            <Header />
            <Suspense fallback={<div>Loading...</div>}>
                <Content />
            </Suspense>
            <SideBarFooter />
        </Sidebar>
    )
}