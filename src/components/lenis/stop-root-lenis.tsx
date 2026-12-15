"use client";

import { useEffect } from "react";
import { useLenis } from "lenis/react";

/** 后台布局：暂停全局 root Lenis，离开时恢复。须放在嵌套 ReactLenis 之外。 */
export function StopRootLenis({ children }: { children: React.ReactNode }) {
    const lenis = useLenis();

    useEffect(() => {
        lenis?.stop();
        return () => {
            lenis?.start();
        };
    }, [lenis]);

    return children;
}
