import { faker } from "@faker-js/faker";
import { LANG } from "@/constant/globals.constant";
import type { PageInputSchema } from "@/schema/content/page.schema";

function slugPath() {
    const slug = faker.helpers
        .slugify(faker.lorem.words({ min: 1, max: 3 }))
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "") || "page";
    return `/${slug}`;
}

export function createPageInput(
    overrides: Partial<PageInputSchema> = {},
): PageInputSchema {
    const title = faker.lorem.sentence({ min: 3, max: 6 });
    const text = faker.lorem.paragraph();
    const status = overrides.status ?? "draft";
    return {
        type: "page",
        status,
        locale: LANG[0],
        title,
        path: status === "draft" ? "" : slugPath(),
        description: faker.lorem.sentence(),
        seoTitle: title,
        htmlBody: `<p>${text}</p>`,
        jsonBody: {
            type: "doc",
            content: [{ type: "paragraph", content: [{ type: "text", text }] }],
        },
        ...overrides,
    };
}