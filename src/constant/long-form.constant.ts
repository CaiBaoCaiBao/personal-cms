import { QueryLongFormSchema } from "@/schema/content/long-form.schema";
import { PaginationForm, SlugQueryForm } from "@/schema/globals.schema";
import { ContentStatus } from "@/type/globals.type";

const BASE = "long-form" as const;

export const LONG_FORM_QUERY_KEY = {
    all: () => [BASE, "all"] as const,
    list: (query: QueryLongFormSchema, page: PaginationForm) =>
        [...LONG_FORM_QUERY_KEY.all(), "list", query, page] as const,
    edit: (slug: SlugQueryForm) => [BASE, "edit", slug] as const,
    view: (slug: SlugQueryForm) => [BASE, "view", slug] as const,
}

export const LONG_FORM_MUTATION_KEY = {
    create: () => [BASE, "create"] as const,
    update: () => [BASE, "update"] as const,
    delete: () => [BASE, "delete"] as const,
    batchDelete: () => [BASE, "batch", "delete"] as const,
    batchRemove: () => [BASE, "batch", "remove"] as const,
    remove: () => [BASE, "remove"] as const,
    batchArchive: () => [BASE, "batch", "archive"] as const,
    batchRestore: () => [BASE, "batch", "restore"] as const,
}

export const ALLOWED: Record<ContentStatus, ContentStatus[]> = {
    DRAFT: ["DRAFT", "PUBLISHED"],
    PUBLISHED: ["PUBLISHED", "ARCHIVED"],
    ARCHIVED: ["PUBLISHED"],
}