"use client";

import { TocItem } from "../editor/type";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import { useEffect, useRef } from "react";

interface Props {
    toc: TocItem[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
    className?: string;
}

function scrollToHeading(id: string) {
    const heading = document.querySelector<HTMLElement>(
        `[data-toc-id="${CSS.escape(id)}"]`,
    );
    if (!heading) return;
    heading.scrollIntoView({ behavior: "smooth", block: "start" });
}

function TocList({
    toc,
    onItemClick,
}: {
    toc: TocItem[];
    onItemClick?: (item: TocItem) => void;
}) {
    const activeRef = useRef<HTMLAnchorElement | null>(null);
    const activeId = toc.find((item) => item.isActive)?.id;

    useEffect(() => {
        activeRef.current?.scrollIntoView({
            block: "nearest",
            behavior: "smooth",
        });
    }, [activeId]);

    if (toc.length === 0) {
        return (
            <p className="px-3 py-8 text-center text-xs leading-relaxed text-muted-foreground/80">
                Headings you add will show up here
            </p>
        );
    }

    return (
        <ul className="flex flex-col gap-0.5">
            {toc.map((item) => (
                <li key={item.id}>
                    <a
                        ref={item.isActive ? activeRef : undefined}
                        href={`#${item.id}`}
                        data-active={item.isActive || undefined}
                        data-scrolled-over={item.isScrolledOver || undefined}
                        className={cn(
                            "block truncate rounded-md px-2 py-1.5 text-sm leading-snug text-muted-foreground transition-colors",
                            "hover:bg-muted hover:text-foreground",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                            item.isScrolledOver && "text-foreground/80",
                            item.isActive && "bg-muted font-medium text-foreground",
                        )}
                        style={{
                            paddingLeft: `${0.5 + Math.max(item.level - 1, 0) * 0.75}rem`,
                        }}
                        onClick={(event) => {
                            event.preventDefault();
                            scrollToHeading(item.id);
                            onItemClick?.(item);
                        }}
                    >
                        {item.textContent}
                    </a>
                </li>
            ))}
        </ul>
    );
}

function TocPanel({
    toc,
    className,
    onItemClick,
}: {
    toc: TocItem[];
    className?: string;
    onItemClick?: (item: TocItem) => void;
}) {
    return (
        <aside
            data-slot="toc"
            className={cn(
                "flex h-full min-h-0 w-[240px] shrink-0 flex-col border-r border-border bg-muted/20",
                className,
            )}
        >
            <div className="flex h-10 shrink-0 items-center border-b border-border px-3">
                <h2 className="truncate text-sm font-medium tracking-tight">
                    Contents
                </h2>
            </div>

            <nav
                aria-label="Table of contents"
                className="min-h-0 flex-1 overflow-y-auto px-2 py-2"
            >
                <TocList toc={toc} onItemClick={onItemClick} />
            </nav>
        </aside>
    );
}

export function ToC(props: Props) {
    const { toc, open, onOpenChange, className } = props;
    const isMobile = useIsMobile();

    if (isMobile) {
        return (
            <Sheet open={open} onOpenChange={onOpenChange}>
                <SheetContent
                    side="left"
                    className="w-[280px] gap-0 p-0 sm:max-w-[280px]"
                >
                    <SheetHeader className="border-b border-border px-4 py-3">
                        <SheetTitle>Contents</SheetTitle>
                        <SheetDescription className="sr-only">
                            Jump to a heading in the document
                        </SheetDescription>
                    </SheetHeader>
                    <nav
                        aria-label="Table of contents"
                        className="min-h-0 flex-1 overflow-y-auto px-2 py-2"
                    >
                        <TocList
                            toc={toc}
                            onItemClick={() => onOpenChange(false)}
                        />
                    </nav>
                </SheetContent>
            </Sheet>
        );
    }

    if (!open) return null;

    return <TocPanel toc={toc} className={className} />;
}
