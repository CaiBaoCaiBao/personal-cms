"use server";

import { actionHandler } from "@/lib/utils/handler";
import {
    pageSchema,
    updatePageSchema,
    type PageSchema,
} from "@/lib/schema/conent/page.schema";
import { idQuerySchema } from "@/lib/schema/global.schema";
import { uuidv7 } from "uuidv7";
import { BadRequestError } from "@/lib/utils";

const emptyPage = (): PageSchema => ({
    path: "",
    seoTitle: "",
    description: "",
    content: {
        title: "",
        type: "page",
        status: "draft",
    },
    body: {
        htmlBody: "",
        jsonBody: { type: "doc", content: [] },
    },
});

export const createPageAction = actionHandler({
    module: "CONTENT_PAGE",
    schema: pageSchema,
    handler: async (input) => {
        if (input.content.status === "archived") {
            throw new BadRequestError(
                "CONTENT_PAGE",
                "Cannot create archived page",
            );
        }
        await new Promise((resolve) => setTimeout(resolve, 1000));
        return { ok: true, data: uuidv7() };
    },
});

export const getPageAction = actionHandler({
    module: "CONTENT_PAGE",
    schema: idQuerySchema,
    handler: async (id) => {
        await new Promise((resolve) => setTimeout(resolve, 300));
        // TODO: replace mock with DB lookup by id
        void id;
        return { ok: true, data: emptyPage() };
    },
});

export const updatePageAction = actionHandler({
    module: "CONTENT_PAGE",
    schema: updatePageSchema,
    handler: async ({ id, page }) => {
        if (page.content.status === "archived") {
            throw new BadRequestError(
                "CONTENT_PAGE",
                "Use archive action to archive a page",
            );
        }
        await new Promise((resolve) => setTimeout(resolve, 1000));
        return { ok: true, data: id };
    },
});

export const archivePageAction = actionHandler({
    module: "CONTENT_PAGE",
    schema: idQuerySchema,
    handler: async (id) => {
        await new Promise((resolve) => setTimeout(resolve, 800));
        // TODO: enforce published → archived and discard unsaved body server-side
        return { ok: true, data: id };
    },
});
