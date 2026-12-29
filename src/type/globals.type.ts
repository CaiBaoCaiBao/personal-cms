import {
    CONTENT_STATUS,
    CONTENT_TYPE,
} from "@/constant/content-base.constant";
import { LANG } from "@/constant/globals.constant";

export type ContentStatus = typeof CONTENT_STATUS[number];
export type ContentType = typeof CONTENT_TYPE[number];
export type Lang = typeof LANG[number];
export type Module = "CONTENT" | "CONTENT_PAGE" | "CONTENT_LONG_FORM" | "TRANSLATOR" | "LOCALE";
