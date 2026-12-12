import { z } from "zod";
import { NextRequest } from "next/server";
import { routeHandler, searchParamsObject } from "@/handler";
import { contentBaseQuerySchema } from "@/schema/content/content-base.schema";
import { paginationQuerySchema } from "@/schema/globals.schema";
import { ContentService } from "@/service";

const listRecycleSchema = z.object({
    query: contentBaseQuerySchema,
    page: paginationQuerySchema,
});
type ListRecycleForm = z.input<typeof listRecycleSchema>;

export const GET = routeHandler({
    module: "CONTENT",
    schema: listRecycleSchema,
    parseInput: (req: NextRequest): ListRecycleForm => {
        const raw = searchParamsObject(req);
        const { pageIndex, pageSize, ...query } = raw;
        return {
            query,
            page: { pageIndex, pageSize },
        } as ListRecycleForm;
    },
    handler: async ({ query, page }) => {
        const data = await ContentService.lists(query, page);
        return { ok: true, data };
    }
})