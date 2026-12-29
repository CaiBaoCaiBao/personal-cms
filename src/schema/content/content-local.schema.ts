import { z } from "zod";
import { LANG } from "@/constant/globals.constant";
import { ContentStatus } from "@/type/globals.type";

export function buildContentLocalSchema(status: ContentStatus) {
    return z.object({
        locale: z.enum(LANG),
        title: status === "draft"
            ? z.string().trim().overwrite((title) => title === "" ? "Untitled" : title)
            : z.string().trim().min(1, "标题不能为空"),
        description: z.string().trim(),
        seoTitle: z.string().trim(),
    });
}
