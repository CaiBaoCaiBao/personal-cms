"use server";

import {ContentService} from "@/service";
import { actionHandler } from "../action-handler";
import { createLongFormSchema } from "@/schema/content/long-form.schema";


export const createLongFormAction = actionHandler({
    module: "CONTENT",
    schema: createLongFormSchema,
    handler: async (input) => {
        await ContentService.createContent(input);
        return { ok: true };
    }
})