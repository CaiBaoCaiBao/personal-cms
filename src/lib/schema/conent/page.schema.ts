import { z } from "zod";

import { contentBaseSchema } from "./content-base.schema";
import { contentBodySchema } from "./content-body.schema";

const PAGE_PATH_SEGMENT = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RESERVED_PATHS = new Set(["admin", "api", "login", "_next"]);

/** 相对路径，不含前导 `/`（UI 上 `/` 仅作前缀展示） */
const pagePathSchema = z
    .string()
    .trim()
    .min(1, "路径不能为空")
    .max(120, "路径过长")
    .refine((v) => !v.startsWith("/") && !v.endsWith("/"), {
        message: "路径不要以 / 开头或结尾",
    })
    .refine((v) => !v.includes("//"), {
        message: "路径不能包含连续斜杠",
    })
    .refine(
        (v) => v.split("/").every((seg) => PAGE_PATH_SEGMENT.test(seg)),
        {
            message: "每段只能用小写字母、数字和连字符",
        },
    )
    .refine((v) => !RESERVED_PATHS.has(v.split("/")[0]!), {
        message: "该路径前缀为保留路径",
    });

const selfSchema = z.object({
    path: pagePathSchema,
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

export const pageSchema = selfSchema.extend({
    content: contentBaseSchema,
    body: contentBodySchema,
});

export type PageSchema = z.input<typeof pageSchema>;
export type PageDTO = z.output<typeof pageSchema>;
