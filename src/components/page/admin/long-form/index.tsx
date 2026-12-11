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
import { useCallback } from "react";
import { Checkbox } from "@/components/ui/checkbox";

export function LongForm() {
    const query = {
        type: "LONGFORM" as const,
        status: "DRAFT" as const
    }
    const page = {
        pageIndex: 0,
        pageSize: 10
    }
    const { batch, selectedItems } = useLongFormState();
    const { selectItem, unselectItem } = useLongFormActions();
    const { data } = useQuery(LongFormQuery.list(query, page));
    if (!data) return <div>Loading...</div>;

    const list = data.list;
    const total = data.total;
    const handleSelectItem = useCallback((id: string) => {
        if (selectedItems.includes(id)) {
            unselectItem(id);
        } else {
            selectItem(id);
        }
    }, [selectItem, unselectItem, selectedItems]);

    return (
        <div>
            {list.map((item, itemIndex) => {
                const index = (itemIndex + 1).toString().padStart(2, "0");
                return (
                    <Item key={item.id} variant="outline" size="sm">
                        <ItemContent>
                            <ItemTitle>{index}. {item.title}</ItemTitle>
                            <ItemDescription className="flex items-center gap-2">
                                {item.status !== "ARCHIVED" ? (<>
                                    {item.publishedAt && <span>Published: {formatDate(item.publishedAt, "YYYY-MM-DD HH:mm")}</span>}
                                    {item.updatedAt && <span>Updated: {formatDate(item.updatedAt, "YYYY-MM-DD HH:mm")}</span>}
                                </>) : (<>
                                    {item.archivedAt && <span>Archived: {formatDate(item.archivedAt, "YYYY-MM-DD HH:mm:ss")}</span>}
                                </>)}

                            </ItemDescription>
                        </ItemContent>
                        <ItemActions>
                            {batch ?
                                <LongFormActions item={item} /> :
                                <Checkbox
                                    checked={selectedItems.includes(item.id)}
                                    onCheckedChange={() => handleSelectItem(item.id)}
                                />
                            }
                        </ItemActions>
                    </Item>
                )
            })}
        </div>
    )
}