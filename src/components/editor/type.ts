import type { LucideIcon } from "lucide-react";

export type MenuBtnOptions = {
    id: string;
    label: string;
    icon: LucideIcon;
}

export type MenuDropdownItem = {
    id: string;
    label: string;
    /** 紧凑工具栏触发器上的短文案 */
    short?: string;
    icon?: LucideIcon;
    color?: string;
}

export type MenuDropdownOptions = {
    id: string;
    label: string;
    icon: LucideIcon;
    items: MenuDropdownItem[];
}

export type TocItem = {
    id: string;
    textContent: string;
    level: number;
    itemIndex: number;
    isActive: boolean;
    isScrolledOver: boolean;
    pos: number;
}