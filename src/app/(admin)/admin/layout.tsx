import { SidebarInset } from "@/components/ui/sidebar";
import Provider from "./provider";
import { AppHeaderFrame } from "@/components/app-header";
import { AdminHeader } from "./admin-header";
import { AdminSidebar } from "@/components/page/admin/side-bar";

export default function Layout({ children }: LayoutProps<"/admin">) {
    return (
        <Provider>
            <AdminSidebar/>
            <SidebarInset>
                <AppHeaderFrame>
                    <AdminHeader />
                    {children}
                </AppHeaderFrame>
            </SidebarInset>
        </Provider>
    )
}