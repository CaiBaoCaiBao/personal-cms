import { routeHandler } from "@/handler";
import { slugQuerySchema } from "@/schema/globals.schema";
import { LongFormService } from "@/service";

export const GET = routeHandler({
    module: "CONTENT",
    schema: slugQuerySchema,
    parseInput: async (_req, ctx: { params: Promise<{ slug: string }> }) => {
        const { slug } = await ctx.params;
        return slug;
    },
    handler: async (slug) => {
        const data = await LongFormService.getEditItem(slug);
        return { ok: true, data };
    },
});
