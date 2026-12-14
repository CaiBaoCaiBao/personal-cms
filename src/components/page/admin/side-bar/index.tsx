import { Sidebar } from "@/components/ui/sidebar";
import { Header } from "./header";
import { Content } from "./content";

export function AdminSidebar() {
    return (
        <Sidebar variant="floating" collapsible="icon">
            <Header />
            <Content/>
        </Sidebar>
    )
}