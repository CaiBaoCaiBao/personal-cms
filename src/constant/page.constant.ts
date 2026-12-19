const BASE = "content-page" as const;

export const PAGE_CONTENT_QUERY_KEY = {
    all: () => [BASE] as const,
    list: () => [...PAGE_CONTENT_QUERY_KEY.all(), "list"] as const,
    item: (id: string) => [...PAGE_CONTENT_QUERY_KEY.all(), "item", id] as const,
}

export const PAGE_CONTENT_MUTATION_KEY = {
    new: () => [...PAGE_CONTENT_QUERY_KEY.all(), "new"] as const,
    update: () => [...PAGE_CONTENT_QUERY_KEY.all(), "update"] as const,
    archive: () => [...PAGE_CONTENT_QUERY_KEY.all(), "archive"] as const,
    remove: () => [...PAGE_CONTENT_QUERY_KEY.all(), "remove"] as const,
}