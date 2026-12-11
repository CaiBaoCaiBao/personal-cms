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
    Edit,
    ArchiveArrowUp,
    Trash2,
    Eye,
} from "lucide-react";
import Link from "next/link";
import { LongFormListVO } from "@/type/content.type";

interface Props {
    item: LongFormListVO
}

export function LongFormActions({ item }: Props) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        size="icon-sm"
                        variant="ghost"
                    >
                        <EllipsisVertical />
                    </Button>
                }
            />
            <DropdownMenuContent>
                <DropdownMenuItem
                    render={
                        <Link href={`/admin/content/long-form/edit/${item.slug}`} />
                    }
                >
                    <Edit /> Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                    render={
                        <Link href={`/content/long-form/${item.slug}`} />
                    }
                >
                    <Eye /> View
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <ArchiveArrowUp /> Archive
                </DropdownMenuItem>
                <DropdownMenuItem
                    variant="destructive"
                >
                    <Trash2 /> Delete
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}