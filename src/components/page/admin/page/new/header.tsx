"use client";

import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import {
    ArrowLeft,
    Save,
    Send,
    PanelLeftCloseIcon,
    TableOfContentsIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
    usePageState,
    usePageAction
} from "@/components/page/admin/page/new/context";
import { useFormContext } from "react-hook-form";
import type { PageSchema } from "@/lib/schema/conent/page.schema";
import { useCallback } from "react";
import { buildPagePayload } from "./build-payload";
import { ContentStatus } from "@/type/globals.type";

export function Header() {
    const router = useRouter();
    const { tocOpen } = usePageState();
    const { toggleToc, setPublishOpen, setStatus } = usePageAction();
    const { handleSubmit, reset, setValue } = useFormContext<PageSchema>();

    const onSaveDraft = useCallback((status: ContentStatus) => {
        void handleSubmit((data) => {
            const payload = buildPagePayload(data, status);
            console.log(payload);
            // reset();
        })();
    }, [handleSubmit]);

    return (
        <AppHeaderSlot className="justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => router.back()}
                >
                    <ArrowLeft />
                    <span className="hidden sm:inline">Back</span>
                </Button>
                <Button
                    size="icon-sm"
                    variant="outline"
                    onClick={toggleToc}
                >
                    {tocOpen ? <PanelLeftCloseIcon /> : <TableOfContentsIcon />}
                </Button>
            </div>

            <div className="flex shrink-0 items-center gap-2">
                <Button
                    aria-label="Save Draft"
                    size="sm"
                    variant="secondary"
                    onClick={() => onSaveDraft("draft")}
                >
                    <Save />
                    <span className="hidden sm:inline">Save Draft</span>
                </Button>
                <Button
                    aria-label="Publish"
                    size="sm"
                    onClick={() => {
                        setPublishOpen(true);
                        setStatus("published");
                        setValue("content.status", "published", { shouldDirty: true });
                    }}>
                    <Send />
                    <span className="hidden sm:inline">Publish</span>
                </Button>
            </div>
        </AppHeaderSlot>
    );
}
