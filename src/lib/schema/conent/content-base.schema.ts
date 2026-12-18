import { z } from "zod";
import {
    CONTENT_TYPE,
} from "@/constant/content-base.constant";

const contentTypeSchema = z.enum(CONTENT_TYPE, "不被允许的内容");

const titleDraftSchema = z
    .string()
    .trim()
    .max(100, "标题太长了，请缩减到100词以内")
    .transform((value) => (value === "" ? "Untitled" : value));

const titleRequiredSchema = z
    .string()
    .trim()
    .min(1, "标题不能为空")
    .max(100, "标题太长了，请缩减到100词以内");

/** 草稿：标题可空，解析后空标题变为 Untitled */
export const contentBaseDraftSchema = z.object({
    title: titleDraftSchema,
    type: contentTypeSchema,
    status: z.literal("draft"),
});

/** 已发布 */
export const contentBasePublishedSchema = z.object({
    title: titleRequiredSchema,
    type: contentTypeSchema,
    status: z.literal("published"),
});

/** 已归档：与发布同级严格 */
export const contentBaseArchivedSchema = z.object({
    title: titleRequiredSchema,
    type: contentTypeSchema,
    status: z.literal("archived"),
});

export const contentBaseSchema = z.discriminatedUnion("status", [
    contentBaseDraftSchema,
    contentBasePublishedSchema,
    contentBaseArchivedSchema,
]);
