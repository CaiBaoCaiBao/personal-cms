import { z } from "zod";
import { ContentStatus } from "@/type/globals.type";
import { contentBaseSchema } from "./content-base.schema";
import { buildContentLocalSchema } from "./content-local.schema";
import { buildContentBodySchema } from "./content-body.schema";

const SLUG_FORMAT = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function slugFormatIssue(slug: string): string | null {
    if (!SLUG_FORMAT.test(slug)) {
        return "只能用小写字母、数字和连字符，且不能以连字符开头或结尾";
    }
    return null;
}

const requiredSlugSchema = z.string().trim().min(1, "slug 不能为空").superRefine((slug, ctx) => {
    const message = slugFormatIssue(slug);
    if (!message) return;
    ctx.addIssue({ code: "custom", message });
});

function buildSlugSchema(status: ContentStatus) {
    if (status === "draft") {
        return z.string().trim().superRefine((slug, ctx) => {
            if (!slug) return;
            const message = slugFormatIssue(slug);
            if (!message) return;
            ctx.addIssue({ code: "custom", message });
        });
    }
    return requiredSlugSchema;
}

function buildLongFormSchema(status: "draft" | "published" | "archived") {
    return contentBaseSchema.extend({
        type: z.literal("long-form", "内容类型必须为 long-form"),
        status: z.literal(status),
        slug: buildSlugSchema(status),
        ...buildContentLocalSchema(status).shape,
        ...buildContentBodySchema(status).shape,
    });
}

export const longFormSchema = z.discriminatedUnion("status", [
    buildLongFormSchema("draft"),
    buildLongFormSchema("published"),
    buildLongFormSchema("archived"),
]);

export type LongFormInputSchema = z.input<typeof longFormSchema>;
export type LongFormOutputSchema = z.output<typeof longFormSchema>;
