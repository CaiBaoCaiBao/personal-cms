import { AppHeader } from "@/components/app-header";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

export function AdminHeader() {
    return (
        <AppHeader>
            <SidebarTrigger />
            <Separator orientation="vertical" className="self-center! h-6" />
        </AppHeader>
    )
}