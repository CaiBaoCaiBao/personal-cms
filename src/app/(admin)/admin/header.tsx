import { AppHeader } from "@/components/app-header";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function AdminHeader() {
    return (
        <AppHeader>
            <SidebarTrigger />
            <Separator orientation="vertical" className="self-center! h-6" />
        </AppHeader>
    )
}