"use client";
import Link from "next/link";
import { ArrowRightIcon, HomeIcon } from "lucide-react";
import { SidebarFooter, useSidebar } from "@/components/ui/sidebar";
// import { ToggleTheme } from "@/components/toggle-theme";
import { Button } from "@/components/ui/button";

export function SideBarFooter() {
    const { open, isMobile } = useSidebar();
    // 移动端侧边栏以抽屉形式展示,始终是展开状态
    const expanded = isMobile || open;

    return (
        <SidebarFooter>
            <Button
                nativeButton={false}
                render={<Link href="/" />}
                variant="outline"
                size={expanded ? "sm" : "icon-sm"}
                className={expanded ? "w-full" : undefined}
                aria-label="Go to Site"
            >
                {expanded ? (
                    <>
                        Go to Site
                        <ArrowRightIcon />
                    </>
                ) : (
                    <HomeIcon />
                )}
            </Button>
            {/* <ToggleTheme
                label={expanded ? "Toggle theme" : undefined}
                aria-label="Toggle theme"
            /> */}
        </SidebarFooter>
    );
}
