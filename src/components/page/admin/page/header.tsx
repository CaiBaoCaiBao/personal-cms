"use client";
import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
    const pathname = usePathname();
    return (
        <AppHeaderSlot>
            <Button
                size="sm"
                render={<Link href={`${pathname}/new`} />}
                nativeButton={false}
            >
                <Plus />
                <span className="hidden sm:inline">New Page</span>
            </Button>
        </AppHeaderSlot>
    )
}