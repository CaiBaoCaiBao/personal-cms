import type { LucideIcon } from "lucide-react";

export type MenuBtnOptions = {
    id: string;
    label: string;
    icon: LucideIcon;
}

export type MenuDropdownOptions = {
    id: string;
    label: string;
    icon: LucideIcon;
    items: MenuBtnOptions[];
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