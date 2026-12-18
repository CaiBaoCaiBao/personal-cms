"use server";

import { actionHandler } from "@/lib/utils/handler";
import { pageSchema } from "@/lib/schema/conent/page.schema";
import { uuidv7 } from "uuidv7";
import { BadRequestError } from "@/lib/utils";

export const createPageAction = actionHandler({
    module: "CONTENT_PAGE",
    schema: pageSchema,
    handler: async (input) => {
        if (input.content.status === "archived") {
            throw new BadRequestError("CONTENT_PAGE", "Cannot create archived page");
        }
        await new Promise(resolve => setTimeout(resolve, 1000));
        return { ok: true, data: uuidv7() };
    }
})