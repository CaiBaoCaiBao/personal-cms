import { z } from "zod";
import {
    CONTENT_STATUS,
    CONTENT_TYPE,
} from "@/constant/content-base.constant";

export const contentBaseSchema = z.object({
    type: z.enum(CONTENT_TYPE),
    status: z.enum(CONTENT_STATUS),
});