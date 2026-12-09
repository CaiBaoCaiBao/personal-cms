const BASE = "long-form" as const;

export const LONG_FORM_QUERY_KEY = {
    all: () => [BASE] as const,
    list: () => [BASE, "list"] as const,
}

export const LONG_FORM_MUTATION_KEY = {
    create: () => [BASE, "create"] as const,
    update: () => [BASE, "update"] as const,
    delete: () => [BASE, "delete"] as const,
}