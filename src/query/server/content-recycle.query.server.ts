import "server-only";
import { queryOptions } from "@tanstack/react-query";
import { CONTENT_BASE_QUERY_KEY } from "@/constant/content-base.constant";
import { ContentService } from "@/service";
import {
    paginationQuerySchema,
    type PaginationForm,
} from "@/schema/globals.schema";
import {
    contentBaseQuerySchema,
    type QueryContentBaseSchema
} from "@/schema/content/content-base.schema";

export class ContentRecyleQuery {
    static list(query: QueryContentBaseSchema, page: PaginationForm) {
        return queryOptions({
            queryKey: CONTENT_BASE_QUERY_KEY.list(query, page),
            queryFn: async () => {
                const parsedQuery = contentBaseQuerySchema.parse(query);
                const parsedPage = paginationQuerySchema.parse(page);
                return ContentService.lists(parsedQuery, parsedPage);
            },
        });
    }
}