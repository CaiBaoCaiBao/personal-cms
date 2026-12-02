import { SidebarInset } from "@/components/ui/sidebar";
import Provider from "./provider";
import { AdminSidebar } from "@/components/page/admin/admin-sidebar";

export default function Layout({ children }: LayoutProps<"/admin">) {
    return (
        <Provider>
            <AdminSidebar />
            <SidebarInset>
                {children}
            </SidebarInset>
        </Provider>
    )
}