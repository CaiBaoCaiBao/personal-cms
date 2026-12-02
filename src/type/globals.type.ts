export type Module = "CONTENT";

export type PaginationQuery = {
    pageIndex: number;
    pageSize: number;
};

export type Row<Model, Fields extends readonly (keyof Model)[]> =
    Pick<Model, Fields[number]>;

export type MatchModule = | "exact" | "prefix" | "regex" | "contains" | "suffix";