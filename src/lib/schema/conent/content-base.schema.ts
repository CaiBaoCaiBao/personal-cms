import { z } from "zod";
import {
    CONTENT_TYPE,
    CONTENT_STATUS,
} from "@/constant/content-base.constant";

export const contentBaseSchema = z.object({
    title: z.string().min(1, "标题不能为空").max(100, "标题太长了，请缩减到100词以内"),
    type: z.enum(CONTENT_TYPE, "不被允许的内容"),
    status: z.enum(CONTENT_STATUS),
})