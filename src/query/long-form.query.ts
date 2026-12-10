import { queryOptions } from "@tanstack/react-query";
import { LONG_FORM_QUERY_KEY } from "@/constant/long-form.constant";
import { queryLongFormAction, queryLongFormEditAction } from "@/action/content/long-form.action";
import { QueryLongFormSchema } from "@/schema/content/long-form.schema";
import { PaginationForm, SlugQueryForm } from "@/schema/globals.schema";

export class LongFormQuery {
    static list(query: QueryLongFormSchema, page: PaginationForm) {
        return queryOptions({
            queryKey: LONG_FORM_QUERY_KEY.list(query, page),
            queryFn: async () => {
                const res = await queryLongFormAction({ query, page });
                if (!res.ok) throw new Error(res.message);
                if (res.data === undefined) throw new Error("查询结果为空");
                return res.data;
            }
        })
    }
    static editItem(slug: SlugQueryForm) {
        return queryOptions({
            queryKey: LONG_FORM_QUERY_KEY.edit(slug),
            queryFn: async () => {
                const res = await queryLongFormEditAction(slug);
                if (!res.ok) throw new Error(res.message);
                return res.data;
            }
        })
    }
}