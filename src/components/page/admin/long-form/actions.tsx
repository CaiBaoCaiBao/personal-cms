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
import { useCallback, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { LongFormMutation } from "@/mutation/long-form.mutation";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogCancel,
    AlertDialogAction,
} from "@/components/ui/alert-dialog";

interface Props {
    item: LongFormListVO
}

export function LongFormActions({ item }: Props) {
    const { mutateAsync: deleteLongForm, isPending: isDeleting } = useMutation(
        LongFormMutation.logicDelete(),
    );
    const { mutateAsync: archiveLongForm, isPending: isArchiving } = useMutation(
        LongFormMutation.batchArchive(),
    );
    const [deleteOpen, setDeleteOpen] = useState(false);
    const busy = isDeleting || isArchiving;

    const onDeleteOpenChange = useCallback(
        (next: boolean) => {
            if (isDeleting) return;
            setDeleteOpen(next);
        },
        [isDeleting],
    );

    const handleDelete = useCallback(async () => {
        setDeleteOpen(false);
        try {
            await deleteLongForm(item.id);
        } catch {
            // onError toast already handled by mutation
        }
    }, [deleteLongForm, item.id]);

    const handleArchive = useCallback(async () => {
        try {
            await archiveLongForm([item.id]);
        } catch {
            // onError toast already handled by mutation
        }
    }, [archiveLongForm, item.id]);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            size="icon-sm"
                            variant="ghost"
                            disabled={busy}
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
                    <DropdownMenuItem
                        onClick={handleArchive}
                        disabled={busy}
                    >
                        <ArchiveArrowUp /> Archive
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        variant="destructive"
                        onClick={() => setDeleteOpen(true)}
                        disabled={busy}
                    >
                        <Trash2 /> Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <AlertDialog open={deleteOpen} onOpenChange={onDeleteOpenChange}>
                <AlertDialogContent size="sm">
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Move 《{item.title}》 to trash?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            You can restore it from trash within 30 days.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={isDeleting}
                        >
                            <Trash2 />
                            <span className="hidden md:inline">Move to trash</span>
                            <span className="md:hidden">Move</span>
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
