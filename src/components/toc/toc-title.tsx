"use client";

import { cn } from "@/lib";
import { useTocContext } from "./toc-context";
import type { TocTitleProps } from "./types";

export function TocTitle({
    title,
    titleId,
    onNavigate,
    className,
}: TocTitleProps) {
    const ctx = useTocContext();

    if (!titleId) {
        return (
            <span
                className={cn(
                    "truncate text-sm font-medium tracking-tight",
                    className,
                )}
            >
                {title}
            </span>
        );
    }

    return (
        <a
            href={`#${titleId}`}
            className={cn(
                "block truncate text-sm font-medium tracking-tight text-foreground",
                "hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                className,
            )}
            onClick={(event) => {
                event.preventDefault();
                ctx?.navigateTo(titleId);
                onNavigate?.();
            }}
        >
            {title}
        </a>
    );
}
