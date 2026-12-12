"use server";
import { z } from "zod";
import { LongFormService } from "@/service";
import { actionHandler } from "@/handler";
import {
    createLongFormSchema,
    updateLongFormSchema,
} from "@/schema/content/long-form.schema";
import {
    idQuerySchema,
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

export const logicDeleteLongFormAction = actionHandler({
    module: "CONTENT",
    schema: idQuerySchema,
    handler: async (input) => {
        const data = await LongFormService.logicDelete(input);
        return { ok: true, data };
    }
})

export const batchLogicDeleteLongFormAction = actionHandler({
    module: "CONTENT",
    schema: z.array(idQuerySchema),
    handler: async (input) => {
        const rows = await LongFormService.batchLogicDelete(input);
        const total = rows.length;
        const data = { rows, total };
        return { ok: true, data };
    }
})

export const removeLongFormAction = actionHandler({
    module: "CONTENT",
    schema: idQuerySchema,
    handler: async (input) => {
        const data = await LongFormService.remove(input);
        return { ok: true, data };
    }
})

export const batchRemoveLongFormAction = actionHandler({
    module: "CONTENT",
    schema: z.array(idQuerySchema),
    handler: async (input) => {
        const rows = await LongFormService.batchRemove(input);
        const total = rows.length;
        const data = { rows, total };
        return { ok: true, data };
    }
})

export const batchArchiveLongFormAction = actionHandler({
    module: "CONTENT",
    schema: z.array(idQuerySchema),
    handler: async (input) => {
        const rows = await LongFormService.batchArchive(input);
        const total = rows.length;
        const data = { rows, total };
        return { ok: true, data };
    }
})

export const batchRestoreLongFormAction = actionHandler({
    module: "CONTENT",
    schema: z.array(idQuerySchema),
    handler: async (input) => {
        const rows = await LongFormService.batchRestore(input);
        const total = rows.length;
        const data = { rows, total };
        return { ok: true, data };
    }
})