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