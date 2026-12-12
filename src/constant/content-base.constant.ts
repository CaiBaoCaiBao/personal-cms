import { QueryContentBaseSchema } from "@/schema/content/content-base.schema";
import { PaginationForm } from "@/schema/globals.schema";

export const CONTENT_TYPE = ["LONGFORM"] as const;
export const CONTENT_STATUS = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

export const CONTENT_TYPE_MAP = {
    LONGFORM: "文章",
} as const;

export const CONTENT_STATUS_MAP = {
    DRAFT: "草稿",
    PUBLISHED: "已发布",
    ARCHIVED: "已归档",
} as const;

const BASE = "content-base" as const;

export const CONTENT_BASE_QUERY_KEY = {
    all: () => [BASE, "all"] as const,
    list: (query: QueryContentBaseSchema, page: PaginationForm) =>
        [...CONTENT_BASE_QUERY_KEY.all(), "list", query, page] as const,
} as const;