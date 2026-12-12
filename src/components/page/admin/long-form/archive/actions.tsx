"use client";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
    EllipsisVertical,
    ArchiveRestore,
    Eye,
} from "lucide-react";
import Link from "next/link";
import { LongFormListVO } from "@/type/content.type";
import { useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { LongFormMutation } from "@/mutation/long-form.mutation";

interface Props {
    item: LongFormListVO
}

export function LongFormArchiveActions({ item }: Props) {
    const { mutateAsync: restoreLongForm, isPending: isRestoring } = useMutation(
        LongFormMutation.batchRestore(),
    );

    const handleRestore = useCallback(async () => {
        try {
            await restoreLongForm([item.id]);
        } catch {
            // onError toast already handled by mutation
        }
    }, [restoreLongForm, item.id]);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        size="icon-sm"
                        variant="ghost"
                        disabled={isRestoring}
                    >
                        <EllipsisVertical />
                    </Button>
                }
            />
            <DropdownMenuContent>
                <DropdownMenuItem
                    render={
                        <Link href={`/admin/content/long-form/archive/${item.slug}`} />
                    }
                >
                    <Eye /> View
                </DropdownMenuItem>
                <DropdownMenuItem
                    onClick={handleRestore}
                    disabled={isRestoring}
                >
                    <ArchiveRestore /> Restore
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
