"use client";
import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Send, Save } from "lucide-react";
import { useRouter } from "next/navigation";

export function Header() {
    const router = useRouter();
    return (
        <AppHeaderSlot className="flex items-center justify-between">
            <div>
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => router.back()}
                >
                    <ArrowLeft />
                    <span className="hidden sm:inline">Back</span>
                </Button>
            </div>
            <div className="flex items-center gap-2">
                <Button size="sm" variant="secondary">
                    <Save />
                    <span className="hidden sm:inline">Save Draft</span>
                </Button>
                <Button size="sm">
                    <Send />
                    <span className="hidden sm:inline">Publish</span>
                </Button>
            </div>
        </AppHeaderSlot>
    )
}