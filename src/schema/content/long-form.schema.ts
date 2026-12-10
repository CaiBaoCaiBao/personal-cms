import { z } from "zod";
import {
    contentBaseSchema,
    contentBaseQuerySchema,
    contentBaseOrderSchema,
    updateContentBaseSchema,
} from "./content-base.schema";
import {
    contentBodySchema,
    updateContentBodySchema,
} from "./content-body.schema";

const longFormSchema = z.object({
    excerpt: z.string().min(1).optional(),
});

export const createLongFormSchema = contentBaseSchema
    .extend(longFormSchema.shape)
    .extend(contentBodySchema.shape);

export const updateLongFormSchema = updateContentBaseSchema
    .extend(longFormSchema.shape)
    .extend(updateContentBodySchema.shape).refine(
        (d) =>
            d.title != null ||
            d.status != null ||
            d.excerpt != null ||
            d.htmlBody != null ||
            d.jsonBody != null,
        { message: "至少更新一个字段" }
    );

export const queryLongFormSchema = contentBaseQuerySchema
    .extend(contentBaseOrderSchema.shape)

export type CreateLongFormSchema = z.input<typeof createLongFormSchema>;
export type CreateLongFormDTO = z.output<typeof createLongFormSchema>;

export type QueryLongFormSchema = z.input<typeof queryLongFormSchema>;
export type QueryLongFormDTO = z.output<typeof queryLongFormSchema>;

export type UpdateLongFormSchema = z.input<typeof updateLongFormSchema>;
export type UpdateLongFormDTO = z.output<typeof updateLongFormSchema>;