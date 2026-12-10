"use client";

import { cn } from "@/lib";
import { useTocContext } from "./toc-context";
import type { TocHeaderProps } from "./types";

export function TocHeader({ className, ...props }: TocHeaderProps) {
    const isMobile = useTocContext()?.isMobile;

    return (
        <div
            data-slot="toc-header"
            className={cn(
                "flex shrink-0 items-center border-b border-border px-3 py-2.5 text-sm font-medium",
                // 避开 Sheet 右上角关闭按钮
                isMobile && "pr-12",
                className,
            )}
            {...props}
        />
    );
}
