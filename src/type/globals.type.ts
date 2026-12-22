import type { LANG_CONSTANT } from "@/constant/lang.constant";

type Lang = (typeof LANG_CONSTANT)[keyof typeof LANG_CONSTANT];

export type {
    Lang,
};