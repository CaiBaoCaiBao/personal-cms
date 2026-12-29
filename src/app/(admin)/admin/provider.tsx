import { SidebarProvider } from "@/components/ui/sidebar";

export default function Provider({
    children
}: {
    children: React.ReactNode
}) {
    return (
        <SidebarProvider className="h-screen">
            {children}
        </SidebarProvider>
    )
}