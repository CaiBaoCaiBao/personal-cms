import "server-only";
import { queryOptions } from "@tanstack/react-query";
import { LONG_FORM_QUERY_KEY } from "@/constant/long-form.constant";
import {
    queryLongFormSchema,
    type QueryLongFormSchema,
} from "@/schema/content/long-form.schema";
import {
    paginationQuerySchema,
    slugQuerySchema,
    type PaginationForm,
    type SlugQueryForm,
} from "@/schema/globals.schema";
import { LongFormService } from "@/service";

/** 服务端预取：进程内直调 Service，与客户端共用 queryKey。 */
export class LongFormQuery {
    static list(query: QueryLongFormSchema, page: PaginationForm) {
        return queryOptions({
            queryKey: LONG_FORM_QUERY_KEY.list(query, page),
            queryFn: async () => {
                const parsedQuery = queryLongFormSchema.parse(query);
                const parsedPage = paginationQuerySchema.parse(page);
                return LongFormService.lists(parsedQuery, parsedPage);
            },
        });
    }

    static editItem(slug: SlugQueryForm) {
        return queryOptions({
            queryKey: LONG_FORM_QUERY_KEY.edit(slug),
            queryFn: async () => {
                const parsedSlug = slugQuerySchema.parse(slug);
                return LongFormService.getEditItem(parsedSlug);
            },
        });
    }
}
