"use client";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import {
    useCallback,
    useMemo,
    useEffect,
    useRef
} from "react";
import Provider from "./provider";
import { cn } from "@/lib/utils";
import { useTocContext } from "./context";
import { TocItem } from "./type";
import { ScrollArea } from "@/components/ui/scroll-area";

function scrollToAnchor(id: string) {
    const el =
        document.querySelector<HTMLElement>(
            `[data-toc-id="${CSS.escape(id)}"]`,
        ) ?? document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
}

interface TocRootProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    className?: string;
    children?: React.ReactNode;
    /** 移动端 Sheet 无障碍标题 */
    label?: string;
}

export function TocRoot({
    open,
    onOpenChange,
    className,
    children,
    label
}: TocRootProps) {
    const isMobile = useIsMobile();
    const navigateTo = useCallback(
        (id: string) => {
            if (isMobile) {
                onOpenChange(false);
                // Sheet 锁 body 滚动，关闭后再定位，避免滚不动/滚错容器
                window.setTimeout(() => scrollToAnchor(id), 220);
                return;
            }
            scrollToAnchor(id);
        },
        [isMobile, onOpenChange],
    );
    const ctx = useMemo(
        () => ({ isMobile, navigateTo }),
        [isMobile, navigateTo],
    );
    if (isMobile) {
        return (
            <Provider value={ctx}>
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
            </Provider>
        );
    }

    if (!open) return null;
    return (
        <Provider value={ctx}>
            <aside
                data-slot="toc"
                className={cn(
                    "flex h-full min-h-0 w-[240px] shrink-0 flex-col border-r border-border bg-muted/20",
                    className,
                )}
            >
                {children}
            </aside>
        </Provider>
    )
}

export function TocHeader({ className, ...props }: React.ComponentProps<"div">) {
    const { isMobile } = useTocContext();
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

interface TocContentProps {
    className?: string;
    children?: React.ReactNode;
};

export function TocContent({
    className,
    children,
}: TocContentProps) {
    const { isMobile } = useTocContext();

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
                {children}
            </nav>
        )
    }

    return (
        <ScrollArea
            data-slot="toc-content"
            aria-label="Table of contents"
            className={cn("min-h-0 flex-1 px-2 py-2", className)}
        >
            {children}
        </ScrollArea>
    );
}

export function TocContentGroup({
    className,
    children,
    ...props
}: React.ComponentProps<"ul">) {
    return (
        <ul data-slot="toc-group" className={cn("flex flex-col gap-0.5", className)} {...props}>
            {children}
        </ul>
    )
}

interface TocContentItemProps {
    item: TocItem;
}

export function TocContentItem({
    item,
    className,
    children,
    ...props
}: TocContentItemProps & React.ComponentProps<"li">) {
    const { navigateTo } = useTocContext();
    const activeRef = useRef<HTMLAnchorElement | null>(null);
    const activeId = item.isActive ? item.id : undefined;

    useEffect(() => {
        if (!activeId) return;
        const el = activeRef.current;
        if (!el) return;
        // 滚动正文时 active 会连续切换；instant 避免 TOC 侧 smooth 动画叠卡
        const frame = requestAnimationFrame(() => {
            el.scrollIntoView({ block: "nearest", behavior: "auto" });
        });
        return () => cancelAnimationFrame(frame);
    }, [activeId]);
    return (
        <li data-slot="toc-item" className={cn(className)} {...props}>
            <a
                ref={item.isActive ? activeRef : undefined}
                href={`#${item.id}`}
                data-active={item.isActive ? "" : undefined}
                data-scrolled-over={
                    item.isScrolledOver && !item.isActive ? "" : undefined
                }
                data-source={item.source}
                style={{ paddingLeft: `${(Math.max(item.level, 1) - 1) * 0.75}rem` }}
                className={cn(
                    "block w-full rounded-md px-2 py-1.5 text-left text-sm text-muted-foreground",
                    "hover:bg-accent hover:text-accent-foreground",
                    item.isScrolledOver && !item.isActive && "text-foreground/70",
                    item.isActive && "bg-accent font-medium text-foreground",
                )}
                onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.id);
                }}
            >
                {item.textContent}
            </a>
            {children}
        </li>
    )
}