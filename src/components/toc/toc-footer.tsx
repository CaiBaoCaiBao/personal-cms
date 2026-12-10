"use client";

import { cn } from "@/lib";
import type { TocFooterProps } from "./types";

export function TocFooter({ className, ...props }: TocFooterProps) {
    return (
        <div
            data-slot="toc-footer"
            className={cn(
                "flex shrink-0 items-center border-t border-border px-3 py-2",
                className,
            )}
            {...props}
        />
    );
}
