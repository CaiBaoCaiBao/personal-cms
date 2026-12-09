import { z } from "zod";
import {
    CONTENT_TYPE,
    CONTENT_STATUS
} from "@/constant/content-base.constant";

export const contentBaseSchema = z.object({
    title: z.string().min(1, "标题不能为空"),
    type: z.enum(CONTENT_TYPE),
    status: z.enum(CONTENT_STATUS),
});

export const contentBaseQuerySchema = z.object({
    title: z.string().trim().optional(),
    createdFrom: z.iso.datetime().optional(),
    createdTo: z.iso.datetime().optional(),
    publishedFrom: z.iso.datetime().optional(),
    publishedTo: z.iso.datetime().optional(),
    type: z.enum(CONTENT_TYPE),
    status: z.enum(CONTENT_STATUS),
}).refine((data) => {
    if (data.status === "PUBLISHED") {
        return data.publishedFrom && data.publishedTo && !data.createdFrom && !data.createdTo;
    } else if (data.status === "DRAFT") {
        return data.createdFrom && data.createdTo && !data.publishedFrom && !data.publishedTo;
    } else if (data.status === "ARCHIVED") {
        return data.createdFrom && data.createdTo && !data.publishedFrom && !data.publishedTo;
    }
});

export const contentBaseOrderSchema = z.object({
    field: z.enum(["publishedAt", "createdAt"]).optional(),
    order: z.enum(["asc", "desc"]).optional(),
});