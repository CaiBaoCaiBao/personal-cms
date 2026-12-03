import { SidebarInset } from "@/components/ui/sidebar";
import Provider from "./provider";
import { AdminSidebar } from "@/components/page/admin/admin-sidebar";
import { AppHeaderFrame } from "@/components/app-header";
import { AdminHeader } from "./header";

export default function Layout({ children }: LayoutProps<"/admin">) {
    return (
        <Provider>
            <AdminSidebar />
            <SidebarInset className="h-full min-h-0 overflow-hidden">
                <AppHeaderFrame>
                    <AdminHeader />
                    <div className="flex min-h-full flex-1 flex-col">
                        {children}
                    </div>
                </AppHeaderFrame>
            </SidebarInset>
        </Provider>
    )
}