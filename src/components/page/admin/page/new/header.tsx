"use client";
import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export function Header() {
    const router = useRouter();
    return (
        <AppHeaderSlot>
            <Button
                size="sm"
                variant="outline"
                onClick={() => router.back()}
            >
                <ArrowLeft />
                <span className="hidden sm:inline">Back</span>
            </Button>
        </AppHeaderSlot>
    )
}