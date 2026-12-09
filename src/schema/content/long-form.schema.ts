import { z } from "zod";
import { contentBaseSchema } from "./content-base.schema";
import { constBodySchema } from "./const-body.schema";

const longFormSchema = z.object({
    excerpt: z.string().min(1, "摘要不能为空").optional(),
});

export const createLongFormSchema = contentBaseSchema
    .extend(longFormSchema.shape)
    .extend(constBodySchema.shape);
export type CreateLongFormSchema = z.input<typeof createLongFormSchema>;
export type CreateLongFormDTO = z.output<typeof createLongFormSchema>;