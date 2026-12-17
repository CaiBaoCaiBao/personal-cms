"use client";

import { ReactLenis, useLenis } from "lenis/react";
import type Lenis from "lenis";
import { cn } from "@/lib/utils";
import { useEffect, type ComponentPropsWithoutRef } from "react";

type Props = ComponentPropsWithoutRef<typeof ReactLenis>;

/** 挂在 Lenis wrapper 上，供编辑器滚动校正读取（避免只改 scrollTop 被 Lenis 下一帧盖掉） */
export type LenisHostElement = HTMLElement & { __lenis?: Lenis };

function BindLenisHost() {
    const lenis = useLenis();

    useEffect(() => {
        if (!lenis) return;
        const host = lenis.rootElement as LenisHostElement;
        host.__lenis = lenis;
        return () => {
            delete host.__lenis;
        };
    }, [lenis]);

    return null;
}

/** 后台内部滚动面：非 root 的嵌套 Lenis */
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
            <BindLenisHost />
            {children}
        </ReactLenis>
    );
}
