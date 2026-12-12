import { queryOptions } from "@tanstack/react-query";
import { LONG_FORM_QUERY_KEY } from "@/constant/long-form.constant";
import { QueryLongFormSchema } from "@/schema/content/long-form.schema";
import { PaginationForm, SlugQueryForm } from "@/schema/globals.schema";
import { parseResult } from "@/lib/parse-result";
import { toSearchParams } from "@/lib/to-search-params";
import type { LongFormEditVO, LongFormListVO } from "@/type/content.type";

export class LongFormQuery {
    static list(query: QueryLongFormSchema, page: PaginationForm) {
        return queryOptions({
            queryKey: LONG_FORM_QUERY_KEY.list(query, page),
            queryFn: async () => {
                const params = toSearchParams({ ...query, ...page });
                const res = await fetch(`/api/long-form?${params}`, {
                    cache: "no-store",
                });
                return parseResult<{
                    list: LongFormListVO[];
                    total: number;
                }>(res);
            }
        })
    }
    static editItem(slug: SlugQueryForm) {
        return queryOptions({
            queryKey: LONG_FORM_QUERY_KEY.edit(slug),
            queryFn: async () => {
                const res = await fetch(
                    `/api/long-form/${encodeURIComponent(String(slug))}`,
                    { cache: "no-store" },
                );
                return parseResult<LongFormEditVO>(res);
            }
        })
    }
}
