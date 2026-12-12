import { queryOptions } from "@tanstack/react-query";
import { PaginationForm, SlugQueryForm } from "@/schema/globals.schema";
import type { Result } from "@/handler/result";
import { toSearchParams } from "@/lib/to-search-params";
import { parseResult } from "@/lib/parse-result";
import { QueryContentBaseDTO } from "@/schema/content/content-base.schema";
import { CONTENT_BASE_QUERY_KEY } from "@/constant/content-base.constant";
import { ContentRecycleListVO } from "@/type/content.type";

export class ContentRecycleQuery {
    static list(query: QueryContentBaseDTO, page: PaginationForm) {
        return queryOptions({
            queryKey: CONTENT_BASE_QUERY_KEY.list(query, page),
            queryFn: async () => {
                const params = toSearchParams({ ...query, ...page });
                const res = await fetch(`/api/content/recycle?${params}`, {
                    cache: "no-store",
                });
                return parseResult<{
                    list: ContentRecycleListVO[];
                    total: number;
                }>(res);
            }
        })
    }
}