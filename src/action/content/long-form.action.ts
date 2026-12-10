"use server";
import { z } from "zod";
import { ContentService } from "@/service";
import { actionHandler } from "../action-handler";
import {
    createLongFormSchema,
    queryLongFormSchema
} from "@/schema/content/long-form.schema";
import {
    paginationQuerySchema,
    slugQuerySchema
 } from "@/schema/globals.schema";


export const createLongFormAction = actionHandler({
    module: "CONTENT",
    schema: createLongFormSchema,
    handler: async (input) => {
        const data = await ContentService.createContent(input);
        return { ok: true, data };
    }
})

const queryLongFormActionSchema = z.object({
    query: queryLongFormSchema,
    page: paginationQuerySchema,
});
export const queryLongFormAction = actionHandler({
    module: "CONTENT",
    schema: queryLongFormActionSchema,
    handler: async ({ query, page }) => {
        const data = await ContentService.lists(query, page);
        return { ok: true, data };
    }
})

export const queryLongFormEditAction = actionHandler({
    module: "CONTENT",
    schema: slugQuerySchema,
    handler: async (input) => {
        const data = await ContentService.getEditItem(input);
        return { ok: true, data };
    }
})