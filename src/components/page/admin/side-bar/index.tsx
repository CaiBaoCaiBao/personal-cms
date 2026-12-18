import { Sidebar } from "@/components/ui/sidebar";
import { Header } from "./header";
import { Content } from "./content";
import { Suspense } from "react";
export function AdminSidebar() {
    return (
        <Sidebar variant="floating" collapsible="icon">
            <Header />
            <Suspense fallback={<div>Loading...</div>}>
                <Content />
            </Suspense>
        </Sidebar>
    )
}