"use client";

import { useCallback, useMemo } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import { scrollToHeading } from "./scroll-to-heading";
import { TocProvider } from "./toc-context";
import type { TocRootProps } from "./types";

export function TocRoot({
    open,
    onOpenChange,
    className,
    children,
    label = "Contents",
}: TocRootProps) {
    const isMobile = useIsMobile();

    const navigateTo = useCallback(
        (id: string) => {
            if (isMobile) {
                onOpenChange(false);
                // Sheet 锁 body 滚动，关闭后再定位，避免滚不动/滚错容器
                window.setTimeout(() => scrollToHeading(id), 220);
                return;
            }
            scrollToHeading(id);
        },
        [isMobile, onOpenChange],
    );

    const ctx = useMemo(
        () => ({ isMobile, navigateTo }),
        [isMobile, navigateTo],
    );

    if (isMobile) {
        return (
            <TocProvider value={ctx}>
                <Sheet open={open} onOpenChange={onOpenChange}>
                    <SheetContent
                        side="left"
                        className={cn(
                            "flex h-full max-h-dvh w-[min(100vw,20rem)] max-w-[20rem] flex-col gap-0 overflow-hidden p-0",
                            className,
                        )}
                    >
                        <SheetHeader className="sr-only">
                            <SheetTitle>{label}</SheetTitle>
                            <SheetDescription>
                                Jump to a heading in the document
                            </SheetDescription>
                        </SheetHeader>
                        {children}
                    </SheetContent>
                </Sheet>
            </TocProvider>
        );
    }

    if (!open) return null;

    return (
        <TocProvider value={ctx}>
            <aside
                data-slot="toc"
                className={cn(
                    "flex h-full min-h-0 w-[240px] shrink-0 flex-col border-r border-border bg-muted/20",
                    className,
                )}
            >
                {children}
            </aside>
        </TocProvider>
    );
}
