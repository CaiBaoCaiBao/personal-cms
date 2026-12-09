import { AppHeaderSlot } from "@/components/app-header";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function EditLongFormHeader() {
    return (
        <AppHeaderSlot>
            <Button
                render={<Link href="/admin/content/long-form" />}
                nativeButton={false}
            >
                List
            </Button>
            <Button
                render={<Link href="/admin/content/long-form/new" />}
                nativeButton={false}
            >
                New
            </Button>
        </AppHeaderSlot>
    )
}