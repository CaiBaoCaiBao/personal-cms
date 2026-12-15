import { SidebarInset } from "@/components/ui/sidebar";
import Provider from "./provider";
import { AppHeaderFrame } from "@/components/app-header";
import { AdminHeader } from "./admin-header";
import { AdminSidebar } from "@/components/page/admin/side-bar";

export default function Layout({ children }: LayoutProps<"/admin">) {
    return (
        <Provider>
            <AdminSidebar />
            <SidebarInset className="h-full min-h-0 overflow-hidden">
                <AppHeaderFrame>
                    <AdminHeader />
                    {children}
                </AppHeaderFrame>
            </SidebarInset>
        </Provider>
    )
}