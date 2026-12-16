export const FLOATING_SCOPES = ["p-floating", "h-floating"] as const;
export const BUBBLE_SCOPES = ["p-bubble", "h-bubble"] as const;
export const FIXED_SCOPES = ["p-fixed", "h-fixed"] as const;
export const MENU_SCOPES = [
    ...FLOATING_SCOPES,
    ...BUBBLE_SCOPES,
    ...FIXED_SCOPES,
] as const;

/** 轨在前、列表在后 → floating/bubble 飞书式「顶图标、下列表」 */
export const SLOT_ORDER = ["inline", "swatch", "block"] as const;

/** 竖向菜单顶部图标轨；其余 slot 为带文案列表。Fixed 忽略此区分，一律横排图标 */
export const RAIL_SLOTS = ["inline", "swatch"] as const;

export function isRailSlot(
    slot: (typeof SLOT_ORDER)[number],
): boolean {
    return (RAIL_SLOTS as readonly string[]).includes(slot);
}