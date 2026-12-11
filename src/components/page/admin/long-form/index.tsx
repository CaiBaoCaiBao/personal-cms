"use client";
import { useQuery } from "@tanstack/react-query";
import { LongFormQuery } from "@/query/long-form.query";
import {
    Item,
    ItemContent,
    ItemTitle,
    ItemActions,
    ItemDescription
} from "@/components/ui/item";
import { LongFormActions } from "./actions";
import { formatDate } from "@/lib";
import {
    useLongFormActions,
    useLongFormState,
} from "./context";
import { useCallback, useMemo } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import type { QueryLongFormSchema } from "@/schema/content/long-form.schema";

export function LongForm() {
    const {
        batch,
        selectedItems,
        keyword,
        publishedFrom,
        publishedTo,
        sortOrder,
    } = useLongFormState();
    const { selectItem, unselectItem } = useLongFormActions();

    const query = useMemo<QueryLongFormSchema>(() => {
        const base: QueryLongFormSchema = {
            type: "LONGFORM",
            status: "PUBLISHED",
            field: "publishedAt",
            order: sortOrder,
            ...(keyword.trim() ? { title: keyword.trim() } : {}),
        };
        if (publishedFrom && publishedTo) {
            return {
                ...base,
                publishedFrom: publishedFrom.toISOString(),
                publishedTo: publishedTo.toISOString(),
            };
        }
        return base;
    }, [keyword, publishedFrom, publishedTo, sortOrder]);

    const page = useMemo(
        () => ({
            pageIndex: 0,
            pageSize: 10,
        }),
        [],
    );

    const { data, isPending } = useQuery(LongFormQuery.list(query, page));

    const handleSelectItem = useCallback(
        (id: string) => {
            if (selectedItems.includes(id)) {
                unselectItem(id);
            } else {
                selectItem(id);
            }
        },
        [selectItem, unselectItem, selectedItems],
    );

    if (isPending || !data) return <div>Loading...</div>;

    const list = data.list;

    return (
        <div className="px-2 sm:px-4 py-4">
            <div className="flex flex-col gap-2">
                {list.map((item, itemIndex) => {
                    const index = (itemIndex + 1).toString().padStart(2, "0");
                    return (
                        <Item key={item.id} variant="outline" size="sm">
                            <ItemContent>
                                <ItemTitle>{index}. {item.title}</ItemTitle>
                                <ItemDescription className="flex items-center gap-2">
                                    {item.publishedAt && (
                                        <span>
                                            Published:{" "}
                                            {formatDate(new Date(item.publishedAt), "YYYY-MM-DD HH:mm")}
                                        </span>
                                    )}
                                    {item.updatedAt && (
                                        <span>
                                            Updated:{" "}
                                            {formatDate(new Date(item.updatedAt), "YYYY-MM-DD HH:mm")}
                                        </span>
                                    )}
                                </ItemDescription>
                            </ItemContent>
                            <ItemActions>
                                {batch ? (
                                    <Checkbox
                                        checked={selectedItems.includes(item.id)}
                                        onCheckedChange={() => handleSelectItem(item.id)}
                                    />
                                ) : (
                                    <LongFormActions item={item} />
                                )}
                            </ItemActions>
                        </Item>
                    )
                })}
            </div>
        </div>
    )
}
