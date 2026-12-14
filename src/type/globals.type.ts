// import { CONTENT_STATUS } from "@/constant/content-base.constant";
// import { CONTENT_TYPE } from "@/constant/content-base.constant";

export type Module = "CONTENT";
// export type ContentStatus = typeof CONTENT_STATUS[number];
// export type ContentType = typeof CONTENT_TYPE[number];

export type PaginationQuery = {
    pageIndex: number;
    pageSize: number;
};

export type Row<Model, Fields extends readonly (keyof Model)[]> =
    Pick<Model, Fields[number]>;

export type MatchModule = | "exact" | "prefix" | "regex" | "contains" | "suffix";