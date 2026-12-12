import {
    LONG_FORM_MUTATION_KEY,
    LONG_FORM_QUERY_KEY
} from "@/constant/long-form.constant";
import {
    CreateLongFormSchema,
    UpdateLongFormSchema
} from "@/schema/content/long-form.schema";
import { mutationOptions } from "@tanstack/react-query";
import {
    batchArchiveLongFormAction,
    batchLogicDeleteLongFormAction,
    batchRemoveLongFormAction,
    batchRestoreLongFormAction,
    createLongFormAction,
    logicDeleteLongFormAction,
    updateLongFormAction
} from "@/action/content/long-form.action";
import { toast } from "@/components/ui/toast";
import { IdQueryForm } from "@/schema/globals.schema";

export class LongFormMutation {
    static create() {
        return mutationOptions({
            mutationKey: LONG_FORM_MUTATION_KEY.create(),
            mutationFn: async (data: CreateLongFormSchema) => {
                const res = await createLongFormAction(data);
                if (!res.ok) throw new Error(res.error.message);
                if (!res.data) throw new Error("创建成功但未返回 slug");
                return res.data;
            },
            onSuccess: (_data, _id, _result, context) => {
                context.client.invalidateQueries({
                    queryKey: LONG_FORM_QUERY_KEY.all(),
                })
                toast.add({
                    title: "Success",
                    description: "Long form created successfully",
                    type: "success"
                })
            },
            onError: (error) => {
                toast.add({
                    title: "Error",
                    description: error.message || "Something went wrong",
                    type: "error"
                })
            }
        })
    }
    static update() {
        return mutationOptions({
            mutationKey: LONG_FORM_MUTATION_KEY.update(),
            mutationFn: async (data: { id: IdQueryForm, data: UpdateLongFormSchema }) => {
                const res = await updateLongFormAction(data);
                if (!res.ok) throw new Error(res.error.message);
                if (!res.data) throw new Error("Update failed");
                return res.data;
            },
            onSuccess: (data, _id, _result, context) => {
                context.client.invalidateQueries({
                    queryKey: LONG_FORM_QUERY_KEY.view({ slug: data }),
                });
                context.client.invalidateQueries({
                    queryKey: LONG_FORM_QUERY_KEY.edit({ slug: data }),
                });
                context.client.invalidateQueries({
                    queryKey: LONG_FORM_QUERY_KEY.view({ slug: data }),
                });
                toast.add({
                    title: "Success",
                    description: "Long form updated successfully",
                    type: "success"
                })
            },
            onError: (error) => {
                toast.add({
                    title: "Error",
                    description: error.message || "Something went wrong",
                    type: "error"
                })
            }
        })
    }
    static logicDelete() {
        return mutationOptions({
            mutationKey: LONG_FORM_MUTATION_KEY.delete(),
            mutationFn: async (data: IdQueryForm) => {
                const res = await logicDeleteLongFormAction(data);
                if (!res.ok) throw new Error(res.error.message);
                return res.data;
            },
            onSuccess: (data, _id, _result, context) => {
                context.client.invalidateQueries({
                    queryKey: LONG_FORM_QUERY_KEY.all(),
                })
                toast.add({
                    title: "Success",
                    description: `Long form 《${data}》 moved to trash successfully`,
                    type: "success"
                })
            },
            onError: (error) => {
                toast.add({
                    title: "Error",
                    description: error.message || "Something went wrong",
                    type: "error"
                })
            }
        })
    }
    static batchLogicDelete() {
        return mutationOptions({
            mutationKey: LONG_FORM_MUTATION_KEY.batchDelete(),
            mutationFn: async (data: Array<IdQueryForm>) => {
                const res = await batchLogicDeleteLongFormAction(data);
                if (!res.ok) throw new Error(res.error.message);
                if (!res.data) throw new Error("Batch logic delete failed");
                return res.data;
            },
            onSuccess: (data, _id, _result, context) => {
                const row = data.rows[0];
                context.client.invalidateQueries({
                    queryKey: LONG_FORM_QUERY_KEY.all(),
                })
                toast.add({
                    title: "Success",
                    description: `${data.total} long forms, including《${row}》, moved to trash successfully`,
                    type: "success"
                })
            },
            onError: (error) => {
                toast.add({
                    title: "Error",
                    description: error.message || "Something went wrong",
                    type: "error"
                })
            }
        })
    }
    static batchRemove() {
        return mutationOptions({
            mutationKey: LONG_FORM_MUTATION_KEY.batchRemove(),
            mutationFn: async (data: Array<IdQueryForm>) => {
                const res = await batchRemoveLongFormAction(data);
                if (!res.ok) throw new Error(res.error.message);
                if (!res.data) throw new Error("Batch remove failed");
                return res.data;
            },
            onSuccess: (data, _id, _result, context) => {
                const row = data.rows[0];
                context.client.invalidateQueries({
                    queryKey: LONG_FORM_QUERY_KEY.all(),
                })
                toast.add({
                    title: "Success",
                    description: `${data.total} long forms, including《${row}》, removed successfully`,
                    type: "success"
                })
            },
            onError: (error) => {
                toast.add({
                    title: "Error",
                    description: error.message || "Something went wrong",
                    type: "error"
                })
            }
        })
    }
    static batchArchive() {
        return mutationOptions({
            mutationKey: LONG_FORM_MUTATION_KEY.batchArchive(),
            mutationFn: async (data: Array<IdQueryForm>) => {
                const res = await batchArchiveLongFormAction(data);
                if (!res.ok) throw new Error(res.error.message);
                if (!res.data) throw new Error("Batch archive failed");
                return res.data;
            },
            onSuccess: (data, _id, _result, context) => {
                const row = data.rows[0];
                context.client.invalidateQueries({
                    queryKey: LONG_FORM_QUERY_KEY.all(),
                })
                toast.add({
                    title: "Success",
                    description: `${data.total} long forms, including《${row}》, archived successfully`,
                    type: "success"
                })
            },
            onError: (error) => {
                toast.add({
                    title: "Error",
                    description: error.message || "Something went wrong",
                    type: "error"
                })
            }
        })
    }
    static batchRestore() {
        return mutationOptions({
            mutationKey: LONG_FORM_MUTATION_KEY.batchRestore(),
            mutationFn: async (data: Array<IdQueryForm>) => {
                const res = await batchRestoreLongFormAction(data);
                if (!res.ok) throw new Error(res.error.message);
                if (!res.data) throw new Error("Batch restore failed");
                return res.data;
            },
            onSuccess: (data, _id, _result, context) => {
                const row = data.rows[0];
                context.client.invalidateQueries({
                    queryKey: LONG_FORM_QUERY_KEY.all(),
                })
                toast.add({
                    title: "Success",
                    description: `${data.total} long forms, including《${row}》, restored successfully`,
                    type: "success"
                })
            },
            onError: (error) => {
                toast.add({
                    title: "Error",
                    description: error.message || "Something went wrong",
                    type: "error"
                })
            }
        })
    }
}