import type { LANG_CONSTANT } from "@/constant/lang.constant";
import type { CONTENT_STATUS, CONTENT_TYPE } from "@/constant/content-base.constant";

type Module = "CONTENT" | "CONTENT_PAGE" | "CONTENT_LONG_FORM" | "TRANSLATOR";
type ContentStatus = (typeof CONTENT_STATUS)[number];
type ContentType = (typeof CONTENT_TYPE)[number];
type Lang = (typeof LANG_CONSTANT)[keyof typeof LANG_CONSTANT];
type PaginationQuery = {
    pageIndex: number;
    pageSize: number;
};
type Row<Model, Fields extends readonly (keyof Model)[]> =
    Pick<Model, Fields[number]>;
type IdQuery = string;

export type {
    Lang,
    Module,
    PaginationQuery,
    ContentStatus,
    ContentType,
    IdQuery,
    Row
};