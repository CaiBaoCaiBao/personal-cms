import { z } from "zod";

import {
    contentBaseArchivedSchema,
    contentBaseDraftSchema,
    contentBasePublishedSchema,
} from "./content-base.schema";
import {
    contentBodyDraftSchema,
    contentBodySchema,
} from "./content-body.schema";
import { idQuerySchema } from "@/lib/schema/global.schema";

const PAGE_PATH_SEGMENT = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RESERVED_PATHS = new Set(["admin", "api", "login", "_next"]);

function pagePathFormatIssues(value: string): string | null {
    if (value.startsWith("/") || value.endsWith("/")) {
        return "路径不要以 / 开头或结尾";
    }
    if (value.includes("//")) {
        return "路径不能包含连续斜杠";
    }
    if (!value.split("/").every((seg) => PAGE_PATH_SEGMENT.test(seg))) {
        return "每段只能用小写字母、数字和连字符";
    }
    if (RESERVED_PATHS.has(value.split("/")[0]!)) {
        return "该路径前缀为保留路径";
    }
    return null;
}

/** 相对路径，不含前导 `/`（UI 上 `/` 仅作前缀展示） */
const pagePathRequiredSchema = z
    .string()
    .trim()
    .min(1, "路径不能为空")
    .max(120, "路径过长")
    .superRefine((v, ctx) => {
        const message = pagePathFormatIssues(v);
        if (!message) return;
        ctx.addIssue({ code: "custom", message });
    });

/** 草稿：路径可空；有值时仍校验格式 */
const pagePathDraftSchema = z
    .string()
    .trim()
    .max(120, "路径过长")
    .superRefine((v, ctx) => {
        if (!v) return;
        const message = pagePathFormatIssues(v);
        if (!message) return;
        ctx.addIssue({ code: "custom", message });
    });

const pageMetaSchema = z.object({
    seoTitle: z
        .string()
        .trim()
        .max(60, "SEO 标题过长，请控制在 60 字以内")
        .optional(),
    description: z
        .string()
        .trim()
        .max(150, "描述过长，请控制在 150 字以内")
        .optional(),
});

export const pageDraftSchema = pageMetaSchema.extend({
    path: pagePathDraftSchema,
    content: contentBaseDraftSchema,
    body: contentBodyDraftSchema,
});

export const pagePublishedSchema = pageMetaSchema.extend({
    path: pagePathRequiredSchema,
    content: contentBasePublishedSchema,
    body: contentBodySchema,
});

export const pageArchivedSchema = pageMetaSchema.extend({
    path: pagePathRequiredSchema,
    content: contentBaseArchivedSchema,
    body: contentBodySchema,
});

/** 按 status 分支：草稿宽松，发布/归档严格 */
export const pageSchema = z.union([
    pageDraftSchema,
    pagePublishedSchema,
    pageArchivedSchema,
]);

export type PageSchema = z.input<typeof pageSchema>;
export type PageDTO = z.output<typeof pageSchema>;

export const updatePageSchema = z.object({
    id: idQuerySchema,
    page: pageSchema,
});

export type UpdatePageInput = {
    id: z.input<typeof idQuerySchema>;
    page: PageSchema;
};
export type UpdatePageDTO = z.output<typeof updatePageSchema>;
