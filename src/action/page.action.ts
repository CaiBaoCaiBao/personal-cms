"use server";

import { actionHandler } from "@/lib/utils/server";
import { pageSchema } from "@/schema/content/page.schema";
import { BadRequestError, excerptFromJsonBody } from "@/lib/utils";
import { uuidv7 } from "uuidv7";

export const createPageAction = actionHandler({
    module: "CONTENT_PAGE",
    schema: pageSchema,
    handler: async (input) => {
        if (input.status === "archived" || input.status === "trash") {
            throw new BadRequestError("CONTENT_PAGE", "Page status is invalid");
        }
        if (input.status === "published") {
            if (input.seoTitle.trim() === "") input.seoTitle = input.title;
            if (input.description.trim() === "") {
                input.description = excerptFromJsonBody(input.jsonBody);
            }
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
        return uuidv7();
    }
})