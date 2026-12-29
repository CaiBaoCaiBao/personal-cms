import { z } from "zod";
import { JSONContent } from "@tiptap/react";
import { ContentStatus } from "@/type/globals.type";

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

export function buildContentBodySchema(status: ContentStatus) {
    return z.object({
        htmlBody: status === "draft"
            ? z.string()
            : z.string().min(1, "发布的正文不能为空"),
        jsonBody: tipTapNodeSchema,
    });
};

export type JsonBody = z.input<typeof tipTapNodeSchema>;