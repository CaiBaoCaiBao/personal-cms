import { SidebarProvider } from "@/components/ui/sidebar";

interface Props {
    children: React.ReactNode;
}

export default function Provider({ children }: Props) {
    return (
        <SidebarProvider className="h-svh overflow-hidden">
            {children}
        </SidebarProvider>
    )
}