import { z } from "zod";
import { NextRequest } from "next/server";
import {
    routeHandler,
    searchParamsObject,
} from "@/handler";
import {queryLongFormSchema} from "@/schema/content/long-form.schema";
import { paginationQuerySchema } from "@/schema/globals.schema";
import { LongFormService } from "@/service";

const listLongFormSchema = z.object({
    query: queryLongFormSchema,
    page: paginationQuerySchema,
});

type ListLongFormForm = z.input<typeof listLongFormSchema>;

export const GET = routeHandler({
    module: "CONTENT",
    schema: listLongFormSchema,
    parseInput: (req: NextRequest): ListLongFormForm => {
        const raw = searchParamsObject(req);
        const { pageIndex, pageSize, ...query } = raw;
        return {
            query,
            page: { pageIndex, pageSize },
        } as ListLongFormForm;
    },
    handler: async ({ query, page }) => {
        const data = await LongFormService.lists(query, page);
        return { ok: true, data };
    },
});
