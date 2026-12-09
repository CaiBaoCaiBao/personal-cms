import { QueryLongFormSchema } from "@/schema/content/long-form.schema";
import { PaginationForm } from "@/schema/globals.schema";

const BASE = "long-form" as const;

export const LONG_FORM_QUERY_KEY = {
    all: () => [BASE] as const,
    list: (query: QueryLongFormSchema, page: PaginationForm) =>
        [BASE, "list", query, page] as const,
}

export const LONG_FORM_MUTATION_KEY = {
    create: () => [BASE, "create"] as const,
    update: () => [BASE, "update"] as const,
    delete: () => [BASE, "delete"] as const,
}