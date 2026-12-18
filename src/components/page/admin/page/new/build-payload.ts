import { excerptFromHtml } from "@/lib/utils/excerpt";
import type { PageSchema } from "@/lib/schema/conent/page.schema";
import type { ContentStatus } from "@/type/globals.type";

export function buildPagePayload(
    data: PageSchema,
    status: ContentStatus,
): PageSchema {
    const description = data.description?.trim()
        ? data.description.trim()
        : excerptFromHtml(data.body.htmlBody ?? "");

    if (status === "draft") {
        return {
            ...data,
            description,
            content: {
                title: data.content.title.trim() || "Untitled",
                type: data.content.type,
                status: "draft",
            },
            body: data.body,
        };
    }

    if (status === "published") {
        return {
            ...data,
            description,
            content: {
                title: data.content.title,
                type: data.content.type,
                status: "published",
            },
            body: data.body,
        };
    }

    return {
        ...data,
        description,
        content: {
            title: data.content.title,
            type: data.content.type,
            status: "archived",
        },
        body: data.body,
    };
}