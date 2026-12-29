const BASE = "page" as const;

export const PAGE_QUERY_KEY = {
    all: () => [BASE, "all"] as const,
}

export const PAGE_MUTATE_KEY = {
    new: () => [...PAGE_QUERY_KEY.all(), "new"] as const,
}