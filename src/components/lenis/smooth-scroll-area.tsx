"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { cn } from "@/lib/utils";
import {
    resolveHeaderHidden,
    useHeaderHiddenReporter,
} from "@/components/app-header";
import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

type Props = ComponentPropsWithoutRef<typeof ReactLenis>;

function HeaderScrollSync() {
    const setHidden = useHeaderHiddenReporter();
    const lastScrollY = useRef(0);
    const hiddenRef = useRef(false);

    useEffect(() => {
        return () => {
            lastScrollY.current = 0;
            hiddenRef.current = false;
            setHidden?.(false);
        };
    }, [setHidden]);

    useLenis((lenis) => {
        if (!setHidden) return;
        const y = lenis.scroll;
        const { hidden, commit } = resolveHeaderHidden(
            y,
            lastScrollY.current,
            hiddenRef.current,
        );
        if (commit) lastScrollY.current = y;
        if (hidden === hiddenRef.current) return;
        hiddenRef.current = hidden;
        setHidden(hidden);
    });

    return null;
}

/** 后台内部滚动面：非 root 的嵌套 Lenis；驱动顶栏下滑隐藏 / 上滑出现 */
export function SmoothScrollArea({
    className,
    options,
    children,
    ...props
}: Props) {
    return (
        <ReactLenis
            className={cn(
                "min-h-0 flex-1 overflow-y-auto",
                "[&>div]:flex [&>div]:min-h-full [&>div]:flex-col",
                className,
            )}
            options={{ lerp: 0.1, ...options }}
            {...props}
        >
            <HeaderScrollSync />
            {children}
        </ReactLenis>
    );
}
