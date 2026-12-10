"use server";
import { z } from "zod";
import { LongFormService } from "@/service";
import { actionHandler } from "../action-handler";
import {
    createLongFormSchema,
    queryLongFormSchema,
    updateLongFormSchema,
} from "@/schema/content/long-form.schema";
import {
    idQuerySchema,
    paginationQuerySchema,
    slugQuerySchema
} from "@/schema/globals.schema";
import { BadRequestError } from "@/lib";


export const createLongFormAction = actionHandler({
    module: "CONTENT",
    schema: createLongFormSchema,
    handler: async (input) => {
        if (input.status === "ARCHIVED") throw new BadRequestError("CONTENT", "content status is invalid");
        const data = await LongFormService.createLongForm(input);
        return { ok: true, data };
    }
})

const updateLongFormActionSchema = z.object({
    id: idQuerySchema,
    data: updateLongFormSchema,
});
export const updateLongFormAction = actionHandler({
    module: "CONTENT",
    schema: updateLongFormActionSchema,
    handler: async ({ id, data }) => {
        const slug = await LongFormService.updateLongForm(id, data);
        return { ok: true, data: slug };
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
        const data = await LongFormService.lists(query, page);
        return { ok: true, data };
    }
})

export const queryLongFormEditAction = actionHandler({
    module: "CONTENT",
    schema: slugQuerySchema,
    handler: async (input) => {
        const data = await LongFormService.getEditItem(input);
        return { ok: true, data };
    }
})