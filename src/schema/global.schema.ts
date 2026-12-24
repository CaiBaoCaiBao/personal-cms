import { z } from "zod";
import { LOCALS } from "@/constant/lang.constant";

export const idQuerySchema = z.uuidv7();

export type IdQuerySchema = z.input<typeof idQuerySchema>;
export type IdQueryDTO = z.output<typeof idQuerySchema>;

export const idsQuerySchema = z
    .array(idQuerySchema)
    .min(1, "至少选择一项")
    .max(100, "一次最多处理 100 项");

export type IdsQuerySchema = z.input<typeof idsQuerySchema>;
export type IdsQueryDTO = z.output<typeof idsQuerySchema>;

export const paginationQuerySchema = z.object({
    pageIndex: z.coerce.number().int().min(0).default(0),
    pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

export type PaginationQuerySchema = z.input<typeof paginationQuerySchema>;
export type PaginationQueryDTO = z.output<typeof paginationQuerySchema>;

export const langQuerySchema = z.enum(LOCALS);

export type LangQuerySchema = z.input<typeof langQuerySchema>;
export type LangQueryDTO = z.output<typeof langQuerySchema>;