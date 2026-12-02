import { TooltipProvider } from "@/components/ui/tooltip";

interface Props {
    children: React.ReactNode;
}

export default function Provider({
    children
}: Props) {
    return (
        <TooltipProvider>
            {children}
        </TooltipProvider>
    )
}