import { z } from "zod";
import { JSONContent } from "@tiptap/react";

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
                }),
            )
            .optional(),
        text: z.string().optional(),
    }),
);

/** 草稿：正文可空 */
export const contentBodyDraftSchema = z.object({
    htmlBody: z.string(),
    jsonBody: tipTapNodeSchema,
});

/** 发布 / 归档：正文必填 */
export const contentBodySchema = z.object({
    htmlBody: z.string().min(1, "HTML内容不能为空"),
    jsonBody: tipTapNodeSchema,
});

export type JsonBody = z.input<typeof tipTapNodeSchema>;
