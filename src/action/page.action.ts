"use server";

import { actionHandler } from "@/lib/utils/handler";
import { pageSchema } from "@/lib/schema/conent/page.schema";
import { uuidv7 } from "uuidv7";

export const createPageAction = actionHandler({
    module: "CONTENT_PAGE",
    schema: pageSchema,
    handler: async (input) => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return { ok: true, data: uuidv7() };
    }
})