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