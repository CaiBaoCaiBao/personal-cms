import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export function NewLongFormHeader() {
    return (
        <AppHeaderSlot>
            <Button
                variant="outline"
                size="sm"
                render={<Link href="/admin/content/long-form" />}
                nativeButton={false}
            >
                <ArrowLeft /><span className="hidden md:inline">Back</span>
            </Button>
        </AppHeaderSlot>
    )
}