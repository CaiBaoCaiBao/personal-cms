import { z } from "zod";
import { LOCALS } from "@/constant/lang.constant";
import { ContentStatus } from "@/type/globals.type";

export function buildContentLocalSchema(status: ContentStatus) {
    return z.object({
        locale: z.enum(LOCALS),
        title: status === "draft"
            ? z.string().trim().overwrite((title) => title === "" ? "Untitled" : title)
            : z.string().trim().min(1, "标题不能为空"),
        description: z.string().trim(),
        seoTitle: z.string().trim(),
    });
}
