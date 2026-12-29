import { z } from "zod";
import {
    CONTENT_STATUS,
    CONTENT_TYPE
} from "@/constant/content-base.constant";

export const contentBaseSchema = z.object({
    status: z.enum(CONTENT_STATUS),
    type: z.enum(CONTENT_TYPE),
});