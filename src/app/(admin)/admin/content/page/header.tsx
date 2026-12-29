"use client";
import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";

export function PageHeader() {
    return (
        <AppHeaderSlot>
            <Button
                size="sm"
                render={<Link href="/admin/content/page/new" />}
                nativeButton={false}
            >
                <Plus />
                <span className="sr-only sm:not-sr-only">Create Page</span>
            </Button>
        </AppHeaderSlot>
    )
}