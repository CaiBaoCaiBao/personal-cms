"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TocTitle } from "./toc-title";
import { useTocContext } from "./toc-context";
import type { TocContentProps } from "./types";

export function TocContent({
    title,
    titleId,
    toc,
    onItemClick,
    onTitleClick,
    className,
}: TocContentProps) {
    const ctx = useTocContext();
    const isMobile = ctx?.isMobile ?? false;
    const activeRef = useRef<HTMLAnchorElement | null>(null);
    const activeId = toc.find((item) => item.isActive)?.id;

    useEffect(() => {
        activeRef.current?.scrollIntoView({
            block: "nearest",
            behavior: "smooth",
        });
    }, [activeId]);

    const list = (
        <ul className="flex flex-col gap-0.5">
            <li>
                <div
                    className={cn(
                        "rounded-md px-2",
                        isMobile ? "py-2.5" : "py-1.5",
                    )}
                >
                    <TocTitle
                        title={title}
                        titleId={titleId}
                        onNavigate={onTitleClick}
                    />
                </div>
            </li>

            {toc.length === 0 ? (
                <li>
                    <p className="px-2 py-6 text-center text-xs leading-relaxed text-muted-foreground/80">
                        Headings you add will show up here
                    </p>
                </li>
            ) : (
                toc.map((item) => {
                    const depth = Math.max(item.level - 1, 0);

                    return (
                        <li key={item.id}>
                            <a
                                ref={item.isActive ? activeRef : undefined}
                                href={`#${item.id}`}
                                data-active={item.isActive || undefined}
                                data-scrolled-over={
                                    item.isScrolledOver || undefined
                                }
                                className={cn(
                                    "block truncate rounded-md pr-2 leading-snug transition-colors",
                                    "text-muted-foreground hover:bg-muted/70 hover:text-foreground active:bg-muted",
                                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                                    isMobile
                                        ? "min-h-11 py-2.5 text-sm"
                                        : "py-1.5 text-[13px]",
                                    item.isScrolledOver &&
                                        !item.isActive &&
                                        "text-foreground/70",
                                    item.isActive &&
                                        "bg-muted font-medium text-foreground",
                                )}
                                style={{
                                    paddingLeft: `${0.5 + depth * 0.75}rem`,
                                }}
                                onClick={(event) => {
                                    event.preventDefault();
                                    ctx?.navigateTo(item.id);
                                    onItemClick?.(item);
                                }}
                            >
                                {item.textContent}
                            </a>
                        </li>
                    );
                })
            )}
        </ul>
    );

    // 移动端用原生滚动，触控更跟手；桌面保留 ScrollArea
    if (isMobile) {
        return (
            <nav
                data-slot="toc-content"
                aria-label="Table of contents"
                className={cn(
                    "min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-2",
                    className,
                )}
            >
                {list}
            </nav>
        );
    }

    return (
        <ScrollArea
            data-slot="toc-content"
            aria-label="Table of contents"
            className={cn("min-h-0 flex-1 px-2 py-2", className)}
        >
            {list}
        </ScrollArea>
    );
}
