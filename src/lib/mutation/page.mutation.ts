import {
    PAGE_MUTATE_KEY,
    PAGE_QUERY_KEY
} from "@/constant/page.constant";
import { PageInputSchema } from "@/schema/content/page.schema";
import { mutationOptions } from "@tanstack/react-query";
import { createPageAction } from "@/action/page.action";
import { useRouter } from "next/navigation";

export class PageMutation {
    
    static new() {
        const router = useRouter();
        return mutationOptions({
            mutationKey: PAGE_MUTATE_KEY.new(),
            mutationFn: async (input: PageInputSchema) => {
                const res = await createPageAction(input);
                if (!res.ok) throw new Error(res.error.message);
                if (!res.data) throw new Error("Page not created");
                return res.data;
            },
            onSuccess: (data, _variables, _onMutateResult, { client }) => {
                client.invalidateQueries({
                    queryKey:PAGE_QUERY_KEY.all()
                })
                router.push(`/admin/content/page/${data}/edit`);
            }
        })
    }
}