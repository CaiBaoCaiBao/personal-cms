import { z } from "zod";
import {
    CONTENT_TYPE,
    CONTENT_STATUS
} from "@/constant/content-base.constant";

export const contentBaseSchema = z.object({
    title: z.string().min(1, "标题不能为空").max(100, "标题太长了，请缩减到100词以内"),
    type: z.enum(CONTENT_TYPE,"不被允许的内容"),
    status: z.enum(CONTENT_STATUS),
});

export const updateContentBaseSchema = z.object({
    title: z.string().min(1, "标题不能为空").max(100, "标题太长了，请缩减到100词以内").optional(),
    status: z.enum(CONTENT_STATUS).optional(),
});

export const contentBaseQuerySchema = z.object({
    title: z.string().trim().optional(),
    createdFrom: z.iso.datetime().optional(),
    createdTo: z.iso.datetime().optional(),
    publishedFrom: z.iso.datetime().optional(),
    publishedTo: z.iso.datetime().optional(),
    archivedFrom: z.iso.datetime().optional(),
    archivedTo: z.iso.datetime().optional(),
    type: z.enum(CONTENT_TYPE),
    status: z.enum(CONTENT_STATUS),
}).refine((data) => {
    const hasCreated = !!(data.createdFrom || data.createdTo);
    const hasPublished = !!(data.publishedFrom || data.publishedTo);
    const hasArchived = !!(data.archivedFrom || data.archivedTo);

    // 没筛日期：直接通过
    if (!hasCreated && !hasPublished && !hasArchived) return true;

    if (data.status === "PUBLISHED") {
        return !!(data.publishedFrom && data.publishedTo) && !hasCreated && !hasArchived;
    }
    if (data.status === "ARCHIVED") {
        return !!(data.archivedFrom && data.archivedTo) && !hasCreated && !hasPublished;
    }
    // DRAFT
    return !!(data.createdFrom && data.createdTo) && !hasPublished && !hasArchived;
}, { message: "日期筛选条件不完整或不匹配当前状态" })

export const contentBaseOrderSchema = z.object({
    field: z.enum(["publishedAt", "createdAt", "archivedAt"]).optional(),
    order: z.enum(["asc", "desc"]).optional(),
});

export type QueryContentBaseSchema = z.input<typeof contentBaseQuerySchema>;
export type QueryContentBaseDTO = z.output<typeof contentBaseOrderSchema>;