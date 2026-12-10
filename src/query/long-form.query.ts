import { queryOptions } from "@tanstack/react-query";
import { LONG_FORM_QUERY_KEY } from "@/constant/long-form.constant";
import { QueryLongFormSchema } from "@/schema/content/long-form.schema";
import { PaginationForm, SlugQueryForm } from "@/schema/globals.schema";
import type { Result } from "@/handler/result";
import { toSearchParams } from "@/handler/to-search-params";
import { apiUrl } from "@/lib/api-url";
import type { LongFormEditVO, LongFormListVO } from "@/type/content.type";

async function parseResult<T>(res: Response): Promise<T> {
    const json = (await res.json()) as Result<T>;
    if (!json.ok) {
        throw new Error(json.message ?? json.error.message);
    }
    if (json.data === undefined) {
        throw new Error("查询结果为空");
    }
    return json.data;
}

export class LongFormQuery {
    static list(query: QueryLongFormSchema, page: PaginationForm) {
        return queryOptions({
            queryKey: LONG_FORM_QUERY_KEY.list(query, page),
            queryFn: async () => {
                const params = toSearchParams({ ...query, ...page });
                const res = await fetch(apiUrl(`/api/long-form?${params}`), {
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
                    apiUrl(`/api/long-form/${encodeURIComponent(String(slug))}`),
                    { cache: "no-store" },
                );
                return parseResult<LongFormEditVO>(res);
            }
        })
    }
}
