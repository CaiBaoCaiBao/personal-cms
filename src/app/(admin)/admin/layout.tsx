import { SidebarInset } from "@/components/ui/sidebar";
import Provider from "./provider";
import { AdminSidebar } from "@/components/page/admin/admin-sidebar";
import { AppHeaderFrame } from "@/components/app-header";
import { AdminHeader } from "./header";

export default function Layout({ children }: LayoutProps<"/admin">) {
    return (
        <Provider>
            <AdminSidebar />
            <SidebarInset>
                <AppHeaderFrame>
                    <AdminHeader />
                    {children}
                </AppHeaderFrame>
            </SidebarInset>
        </Provider>
    )
}