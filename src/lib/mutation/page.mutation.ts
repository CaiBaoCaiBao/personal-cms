import { mutationOptions } from "@tanstack/react-query";
import {
    PAGE_CONTENT_MUTATION_KEY,
    PAGE_CONTENT_QUERY_KEY,
} from "@/constant/page.constant";
import { PageSchema } from "@/lib/schema/conent/page.schema";
import { createPageAction } from "@/action/page.action";
import { toast } from "@/components/ui/toast";

export class PageMutation {
    static new() {
        return mutationOptions({
            mutationKey: PAGE_CONTENT_MUTATION_KEY.new(),
            mutationFn: async (data: PageSchema) => {
                const res = await createPageAction(data);
                if (!res.ok) throw new Error(res.error.message);
                return res.data;
            },
            onSuccess: (_data, variables, _onMutate, { client }) => {
                client.invalidateQueries({
                    queryKey: PAGE_CONTENT_QUERY_KEY.all(),
                });
                const description = variables.content.status === "draft" ?
                    `${variables.content.title} saved successfully` :
                    `${variables.content.title} published successfully`;
                toast.add({
                    title: "Success",
                    description: description,
                    type: "success"
                });
            },
            onError: (error) => {
                toast.add({
                    title: "Error",
                    description: error.message || "create page failed",
                    type: "error"
                })
            }
        })
    }
}