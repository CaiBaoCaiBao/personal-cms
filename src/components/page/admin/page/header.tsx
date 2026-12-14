"use client";
import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { usePathname } from "next/navigation";

export function Header() {
    const pathname = usePathname();
    return (
        <AppHeaderSlot>
            <Button
                size="sm"
                nativeButton={false}
                render={<Link href={`${pathname}/new`} />}
            >
                <Plus />
                <span className="hidden sm:inline">Create Page</span>
            </Button>
        </AppHeaderSlot>
    )
}