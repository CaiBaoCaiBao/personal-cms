import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";

export function LongFormHeader() {
    return (
        <AppHeaderSlot>
            <Button
                size="sm"
                render={<Link href="/admin/content/long-form/new" />}
                nativeButton={false}
            >
                <Plus /><span className="hidden md:inline">New Long Form</span>
            </Button>
        </AppHeaderSlot>
    )
}