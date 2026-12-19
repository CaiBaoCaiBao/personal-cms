import { mutationOptions } from "@tanstack/react-query";
import {
    PAGE_CONTENT_MUTATION_KEY,
    PAGE_CONTENT_QUERY_KEY,
} from "@/constant/page.constant";
import {
    PageSchema,
    type UpdatePageInput,
} from "@/lib/schema/conent/page.schema";
import {
    archivePageAction,
    createPageAction,
    updatePageAction,
} from "@/action/page.action";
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
                const description =
                    variables.content.status === "draft"
                        ? `${variables.content.title} saved successfully`
                        : `${variables.content.title} published successfully`;
                toast.add({
                    title: "Success",
                    description: description,
                    type: "success",
                });
            },
            onError: (error) => {
                toast.add({
                    title: "Error",
                    description: error.message || "create page failed",
                    type: "error",
                });
            },
        });
    }

    static update() {
        return mutationOptions({
            mutationKey: PAGE_CONTENT_MUTATION_KEY.update(),
            mutationFn: async (input: UpdatePageInput) => {
                const res = await updatePageAction(input);
                if (!res.ok) throw new Error(res.error.message);
                return res.data;
            },
            onSuccess: (_data, variables, _onMutate, { client }) => {
                client.invalidateQueries({
                    queryKey: PAGE_CONTENT_QUERY_KEY.all(),
                });
                client.invalidateQueries({
                    queryKey: PAGE_CONTENT_QUERY_KEY.item(variables.id),
                });
                const description =
                    variables.page.content.status === "draft"
                        ? `${variables.page.content.title} saved successfully`
                        : `${variables.page.content.title} published successfully`;
                toast.add({
                    title: "Success",
                    description,
                    type: "success",
                });
            },
            onError: (error) => {
                toast.add({
                    title: "Error",
                    description: error.message || "update page failed",
                    type: "error",
                });
            },
        });
    }

    static archive() {
        return mutationOptions({
            mutationKey: PAGE_CONTENT_MUTATION_KEY.archive(),
            mutationFn: async (id: string) => {
                const res = await archivePageAction(id);
                if (!res.ok) throw new Error(res.error.message);
                return res.data;
            },
            onSuccess: (_data, id, _onMutate, { client }) => {
                client.invalidateQueries({
                    queryKey: PAGE_CONTENT_QUERY_KEY.all(),
                });
                client.invalidateQueries({
                    queryKey: PAGE_CONTENT_QUERY_KEY.item(id),
                });
                toast.add({
                    title: "Success",
                    description: "Page archived successfully",
                    type: "success",
                });
            },
            onError: (error) => {
                toast.add({
                    title: "Error",
                    description: error.message || "archive page failed",
                    type: "error",
                });
            },
        });
    }
}
