export const FLOATING_SCOPES = ["p-floating", "h-floating"] as const;
export const BUBBLE_SCOPES = ["p-bubble", "h-bubble"] as const;
export const MENU_SCOPES = [...FLOATING_SCOPES, ...BUBBLE_SCOPES];
export const SLOT_ORDER = ["block", "inline", "swatch"] as const;