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