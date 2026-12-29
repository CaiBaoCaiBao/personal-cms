import Provider from "./provider";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin-sidebar";
import { AppHeaderFrame, AppHeader } from "@/components/app-header";

function Header() {
    return (
        <AppHeader>
            <SidebarTrigger />
        </AppHeader>
    )
}

export default function Layout({ children }: LayoutProps<"/admin">) {
    return (
        <Provider>
            <AdminSidebar />
            <SidebarInset>
                <AppHeaderFrame>
                    <Header />
                    {children}
                </AppHeaderFrame>
            </SidebarInset>
        </Provider>
    )
}