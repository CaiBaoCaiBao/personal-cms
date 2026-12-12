"use client";
import { AppHeaderSlot } from "@/components/app-header";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
    useEditLongFormActions,
    useEditLongFormState,
} from "./context";
import { type ContentStatus } from "@/type/globals.type";
import { useCallback, useMemo, useState } from "react";
import { LongFormMutation } from "@/mutation/long-form.mutation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Spinner } from "@/components/ui/spinner";
import { useFormContext } from "react-hook-form";
import type { UpdateLongFormSchema } from "@/schema/content/long-form.schema";
import { LONG_FORM_QUERY_KEY } from "@/constant/long-form.constant";
import type { LongFormEditVO } from "@/type/content.type";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
    Trash2,
    Save,
    Send,
    GitCommitVertical,
    PanelLeftCloseIcon,
    TableOfContentsIcon,
    Archive,
    Plus
} from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger
} from "@/components/ui/tooltip";
import { ALLOWED } from "@/constant/long-form.constant";
import {
    AlertDialog,
    AlertDialogTrigger,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogCancel,
    AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { useRouter } from "next/navigation";

export function EditLongFormHeader() {
    const { tocOpen, contentId, status, slug } = useEditLongFormState();
    const { toggleToc } = useEditLongFormActions();
    const { handleSubmit, watch } = useFormContext<UpdateLongFormSchema>();
    const queryClient = useQueryClient();
    const { mutateAsync: updateLongForm, isPending: isUpdating } = useMutation(LongFormMutation.update());
    const { mutateAsync: deleteLongForm, isPending: isDeleting } = useMutation(LongFormMutation.logicDelete());
    const router = useRouter();
    const [open, setOpen] = useState(false);

    const title = watch("title");
    const displayTitle = title?.trim() ? title : "Untitled";
    const submit = useCallback((status: ContentStatus) => {
        if (!contentId) return;
        void handleSubmit(async (values) => {
            try {
                await updateLongForm({ id: contentId, data: { ...values, status } });
                if (status === "ARCHIVED") {
                    queryClient.setQueryData<LongFormEditVO>(
                        LONG_FORM_QUERY_KEY.edit(slug),
                        (prev) =>
                            prev
                                ? {
                                    ...prev,
                                    ...values,
                                    status: "ARCHIVED",
                                    archivedAt: prev.archivedAt ?? new Date(),
                                }
                                : prev,
                    );
                    router.replace(`/admin/content/long-form/archive/${slug}`);
                }
            } catch {
                // onError toast already handled by mutation
            }
        })();
    }, [handleSubmit, updateLongForm, contentId, router, slug, queryClient]);

    const onDeleteOpenChange = useCallback(
        (next: boolean) => {
            if (isDeleting) return;
            setOpen(next);
        },
        [isDeleting],
    );
    const handleDelete = useCallback(async () => {
        if (!contentId) return;
        setOpen(false);
        try {
            await deleteLongForm(contentId);
            router.replace("/admin/content/long-form");
        } catch {
            // onError toast already handled by mutation
        }
    }, [deleteLongForm, contentId, router]);
    const operatBtns = useMemo(() => status ? ALLOWED[status] : [], [status]);
    return (
        <AppHeaderSlot className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Button
                    size="sm"
                    render={<Link href="/admin/content/long-form/new" />}
                    nativeButton={false}
                >
                    <Plus />
                    <span className="hidden md:inline">New</span>
                </Button>
                <Tooltip>
                    <TooltipTrigger
                        render={
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                aria-label={tocOpen ? "Close table of contents" : "Open table of contents"}
                                aria-pressed={tocOpen}
                                onClick={toggleToc}
                            >
                                {tocOpen ? <PanelLeftCloseIcon /> : <TableOfContentsIcon />}
                                <span className="hidden md:inline">Contents</span>
                            </Button>
                        }
                    />
                    <TooltipContent>
                        {tocOpen ? "Hide contents" : "Show contents"}
                    </TooltipContent>
                </Tooltip>
            </div>
            <div className="flex items-center gap-2">
                <AlertDialog open={open} onOpenChange={onDeleteOpenChange}>
                    <AlertDialogTrigger
                        render={
                            <Button
                                size="sm"
                                variant="destructive"
                                disabled={isDeleting || !contentId}
                                aria-busy={isDeleting}
                                aria-label={isDeleting ? "Deleting" : "Delete"}
                            >
                                {isDeleting ? <Spinner /> : <Trash2 />}
                                <span className="hidden md:inline">
                                    {isDeleting ? "Deleting..." : "Delete"}
                                </span>
                            </Button>
                        }
                    />
                    <AlertDialogContent size="sm">
                        <AlertDialogHeader>
                            <AlertDialogTitle>
                                Move 《{displayTitle}》 to trash?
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
                                <span className="hidden md:inline">
                                    Move to trash
                                </span>
                                <span className="md:hidden">
                                    Move
                                </span>
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <Button
                                size="sm"
                            >
                                {isUpdating ? <Spinner /> : <GitCommitVertical />}
                                <span className="hidden md:inline">
                                    {isUpdating ? "Submitting..." : "Submit"}
                                </span>
                            </Button>
                        }
                    />
                    <DropdownMenuContent align="end">
                        {operatBtns.includes("DRAFT") && (
                            <DropdownMenuItem
                                onClick={() => submit("DRAFT")}
                                disabled={isUpdating || !contentId}
                            >
                                <Save /> Save Draft
                            </DropdownMenuItem>
                        )}
                        {operatBtns.includes("PUBLISHED") && (
                            <DropdownMenuItem
                                onClick={() => submit("PUBLISHED")}
                                disabled={isUpdating || !contentId}>
                                <Send /> Publish
                            </DropdownMenuItem>
                        )}
                        {operatBtns.includes("ARCHIVED") && (
                            <DropdownMenuItem
                                onClick={() => submit("ARCHIVED")}
                                disabled={isUpdating || !contentId}>
                                <Archive /> Archive
                            </DropdownMenuItem>
                        )}
                        {/* <DropdownMenuItem disabled onClick={() => setContentStatus("scheduled")}>
                            <Clock /> <span className="hidden md:inline">Schedule</span>
                        </DropdownMenuItem> */}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </AppHeaderSlot>
    )
}