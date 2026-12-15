import type { LucideIcon } from "lucide-react";
import type { Editor } from "@tiptap/react";
import { MENU_SCOPES, SLOT_ORDER } from "./constant";

export interface MenuItem {
    id: string;
    label: string;
    icon: LucideIcon;
}

export interface MenuBtnConfig {
    id: string;
    label: string;
    icon: LucideIcon;
    scope: MenuScope[];
    slot: MenuSlot;
    items?: MenuItem[]
}

export interface MenuCommand {
    run: (editor: Editor) => void;
    isActive: (editor: Editor) => boolean;
    isDisabled: (editor: Editor) => boolean;
}

/** @description 菜单作用域 */
export type MenuScope = typeof MENU_SCOPES[number];

/** @description 菜单插槽 */
export type MenuSlot = typeof SLOT_ORDER[number];