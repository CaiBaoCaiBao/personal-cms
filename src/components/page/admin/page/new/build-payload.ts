import { excerptFromHtml } from "@/lib/utils/excerpt";
import type { PageSchema } from "@/lib/schema/conent/page.schema";
import type { ContentStatus } from "@/type/globals.type";

export function buildPagePayload(
    data: PageSchema,
    status: ContentStatus,
) {
    const description = data.description?.trim()
        ? data.description.trim()
        : excerptFromHtml(data.body.htmlBody ?? "");

    return {
        ...data,
        description,
        content: { ...data.content, status },
    };
}