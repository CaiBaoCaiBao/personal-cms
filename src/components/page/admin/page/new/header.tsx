"use client";

import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
    ArrowLeft,
    Save,
    Send,
    PanelLeftCloseIcon,
    TableOfContentsIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import {
    usePageState,
    usePageAction
} from "@/components/page/admin/page/new/context";

export function Header() {
    const router = useRouter();
    const { tocOpen } = usePageState();
    const { toggleToc } = usePageAction();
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
                    {tocOpen?<PanelLeftCloseIcon/> : <TableOfContentsIcon/> }
                </Button>
                <InputGroup
                    className={cn(
                        "h-8 min-w-0 max-w-[14rem] flex-1 border-transparent bg-muted/40 shadow-none sm:max-w-xs md:max-w-sm",
                        "hover:bg-muted/60",
                        "has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:bg-background has-[[data-slot=input-group-control]:focus-visible]:ring-ring/30",
                        "dark:bg-muted/30 dark:hover:bg-muted/45 dark:has-[[data-slot=input-group-control]:focus-visible]:bg-background",
                    )}
                >
                    <InputGroupAddon
                        align="inline-start"
                        className="pl-2.5 font-mono text-sm font-normal text-muted-foreground/50"
                    >
                        /
                    </InputGroupAddon>
                    <InputGroupInput
                        aria-label="Page path"
                        placeholder="path"
                        spellCheck={false}
                        autoComplete="off"
                        className="h-8 px-1.5 font-mono text-sm placeholder:text-muted-foreground/40"
                    />
                </InputGroup>
            </div>

            <div className="flex shrink-0 items-center gap-2">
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
    );
}
