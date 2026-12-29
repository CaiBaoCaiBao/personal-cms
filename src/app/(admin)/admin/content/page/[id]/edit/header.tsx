"use client";
import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import {
    Plus,
    ArrowLeft,
    Send,
    Trash2,
    Save,
    Archive
} from "lucide-react";
import Link from "next/link";

export function PageHeader() {
    return (
        <AppHeaderSlot className="flex justify-between gap-2">
            <div className="flex items-center gap-2">
                <Button
                    size="sm"
                    variant="outline"
                    render={<Link href="/admin/content/page" />}
                    nativeButton={false}
                >
                    <ArrowLeft />
                    <span className="sr-only sm:not-sr-only">Back to Pages</span>
                </Button>
                <Button
                    size="sm"
                    render={<Link href="/admin/content/page/new" />}
                    nativeButton={false}
                >
                    <Plus />
                    <span className="sr-only sm:not-sr-only">Create Page</span>
                </Button>
            </div>
            <div className="flex items-center gap-2">
                <Button
                    size="sm"
                    variant="ghost"
                >
                    <Save />
                    <span className="sr-only sm:not-sr-only">Save</span>
                </Button>
                <Button
                    size="sm"
                >
                    <Send />
                    <span className="sr-only sm:not-sr-only">Publish</span>
                </Button>
                <Button
                    size="sm"
                    variant="outline"
                >
                    <Archive />
                    <span className="sr-only sm:not-sr-only">Archive</span>
                </Button>
                <Button
                    size="sm"
                    variant="destructive"
                >
                    <Trash2 />
                    <span className="sr-only sm:not-sr-only">Delete</span>
                </Button>
            </div>
        </AppHeaderSlot>
    )
}