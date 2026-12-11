"use client"
import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { Plus, Trash, X } from "lucide-react";
import Link from "next/link";
import {
    useLongFormActions,
    useLongFormState,
} from "./context";
import { useCallback } from "react";

export function LongFormHeader() {
    const { batch, selectedItems } = useLongFormState();
    const { toggleBatch, clearSelectedItems } = useLongFormActions();
    const handleCancelBatch = useCallback(() => {
        toggleBatch();
        clearSelectedItems();
    }, [toggleBatch, clearSelectedItems]);
    const handleDelete = useCallback(() => {
        console.log(selectedItems);
    }, [selectedItems]);
    return (
        <AppHeaderSlot className="flex justify-between">
            <div>
                <Button
                    size="sm"
                    render={<Link href="/admin/content/long-form/new" />}
                    nativeButton={false}
                >
                    <Plus /><span className="hidden md:inline">New Long Form</span>
                </Button>
            </div>
            <div>
                {batch ?
                    <Button size="sm" onClick={toggleBatch}>
                        <span className="hidden md:inline">Batch Action</span>
                        <span className="md:hidden">Batch</span>
                    </Button> :
                    (<div className="flex items-center gap-2">
                        <Button
                            size="sm"
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={selectedItems.length === 0}
                        >
                            <Trash />
                            <span className="hidden md:inline">Delete</span>
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={handleCancelBatch}
                        >
                            <X />
                            <span className="hidden md:inline">Cancel Batch</span>
                        </Button>
                    </div>)
                }
            </div>
        </AppHeaderSlot>
    )
}