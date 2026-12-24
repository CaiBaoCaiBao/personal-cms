"use client";
import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { Save, ArrowLeft } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";

export function Header() {
    const pathname = usePathname();
    const back = pathname.lastIndexOf("/");
    return (
        <AppHeaderSlot>
            <Button
                size="sm"
                variant="outline"
                render={<Link href={pathname.substring(0, back)} />}
                nativeButton={false}
            >
                <ArrowLeft />
                <span className="hidden sm:inline">Back to List</span>
            </Button>
        </AppHeaderSlot>
    )
}