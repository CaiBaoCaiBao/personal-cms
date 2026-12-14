import {
    LayoutDashboard,
    Book,
    Recycle,
    StickyNote,
    type LucideIcon
} from "lucide-react";
import type { MatchModule } from "@/type/globals.type";

export type NavItemConfig = {
    id: string;
    label: string;
    icon?: LucideIcon;
    href: string;
    match: Exclude<MatchModule, "contain">;
    /** 激活匹配用；不传则用 href */
    matchPattern?: string;
}

export type NavGroupConfig = {
    id: string;
    label: string;
    icon?: LucideIcon;
    href?: string;
    match: Exclude<MatchModule, "contain">;
    matchPattern?: string;
    children: NavItemConfig[]
}

export type AppNavConfig = NavItemConfig | NavGroupConfig;

export function isNavGroup(item: AppNavConfig): item is NavGroupConfig {
    return "children" in item;
}

export const adminNavConfig: AppNavConfig[] = [
    {
        id: "dashboard",
        label: "Dashboard",
        icon: LayoutDashboard,
        href: "/admin",
        match: "exact",
    },
    {
        id: "content",
        label: "Content Management",
        icon: Book,
        href: "/admin/content",
        match: "prefix",
        children: [
            {
                id: "long-form",
                label: "Long Form",
                icon: Book,
                href: "/admin/content/long-form",
                match: "prefix",
            },
            {
                id: "recycle-bin",
                label: "Recycle Bin",
                icon: Recycle,
                href: "/admin/content/recycle-bin",
                match: "exact",
            },
        ],
    },
    {
        id: "page",
        label: "Page Management",
        icon: StickyNote,
        href: "/admin/page",
        match: "prefix",
    },
]
