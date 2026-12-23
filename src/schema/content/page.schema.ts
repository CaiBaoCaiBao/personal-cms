import { z } from "zod";
import { LOCALS } from "@/constant/lang.constant";
import { ContentStatus } from "@/type/globals.type";
import { contentBaseSchema } from "./content-base.schema";
import { buildContentLocalSchema } from "./content-local.schema";
import { buildContentBodySchema } from "./content-body.schema";

const PATH_SEGMENT = /^[a-z0-9-]+$/;
const RESERVED_PATHS = new Set([
    "admin",
    "api",
    "_next",
    ...LOCALS,
]);

function pathFormatIssue(path: string): string | null {
    if (!path.startsWith("/")) {
        return "路径必须以 / 开头";
    }
    if (path.includes("//")) {
        return "路径不能包含连续斜杠";
    }
    if (path === "/") {
        return null;
    }

    const segments = path.slice(1).split("/");
    if (!segments.every((segment) => PATH_SEGMENT.test(segment))) {
        return "每段只能用小写字母、数字和连字符";
    }
    if (RESERVED_PATHS.has(segments[0]!)) {
        return "该路径前缀为保留路径";
    }
    return null;
}

const requiredPathSchema = z.string().trim().min(1, "路径不能为空").superRefine((path, ctx) => {
    const message = pathFormatIssue(path);
    if (!message) return;
    ctx.addIssue({ code: "custom", message });
});

function buildPathSchema(status: ContentStatus) {
    if (status === "draft") {
        return z.string().trim().superRefine((path, ctx) => {
            if (!path) return;
            const message = pathFormatIssue(path);
            if (!message) return;
            ctx.addIssue({ code: "custom", message });
        });
    }
    return requiredPathSchema;
}

function buildPageSchema(status: "draft" | "published" | "archived") {
    return contentBaseSchema.extend({
        type: z.literal("page", "内容类型必须为 page"),
        status: z.literal(status),
        path: buildPathSchema(status),
        ...buildContentLocalSchema(status).shape,
        ...buildContentBodySchema(status).shape,
    });
}

export const pageSchema = z.discriminatedUnion("status", [
    buildPageSchema("draft"),
    buildPageSchema("published"),
    buildPageSchema("archived"),
]);

export type PageInputSchema = z.input<typeof pageSchema>;
export type PageOutputSchema = z.output<typeof pageSchema>;