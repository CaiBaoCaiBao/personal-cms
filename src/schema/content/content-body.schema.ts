import { z } from "zod";
import type { JSONContent } from "@tiptap/react";

const tipTapNodeSchema: z.ZodType<JSONContent> = z.lazy(() =>
    z.object({
        type: z.string().optional(),
        attrs: z.record(z.string(), z.unknown()).optional(),
        content: z.array(tipTapNodeSchema).optional(),
        marks: z
            .array(
                z.object({
                    type: z.string(),
                    attrs: z.record(z.string(), z.unknown()).optional(),
                })
            )
            .optional(),
        text: z.string().optional(),
    })
)

export const contentBodySchema = z.object({
    htmlBody: z.string().min(1, "HTML内容不能为空"),
    jsonBody: tipTapNodeSchema,
});

export const updateContentBodySchema = z.object({
    htmlBody: z.string().min(1, "HTML内容不能为空").optional(),
    jsonBody: tipTapNodeSchema.optional(),
}).refine(
    (d) => (d.htmlBody == null) === (d.jsonBody == null),
    { message: "htmlBody 与 jsonBody 需同时提供" }
);

export type JsonBody = z.input<typeof tipTapNodeSchema>;