"use client";
import { AppHeaderSlot } from "@/components/app-header";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
    useEditLongFormActions,
    useEditLongFormState,
} from "./context";
import { type ContentStatus } from "@/type/globals.type";
import { useCallback, useMemo } from "react";
import { LongFormMutation } from "@/mutation/long-form.mutation";
import { useMutation } from "@tanstack/react-query";
import { Spinner } from "@/components/ui/spinner";
import { useFormContext } from "react-hook-form";
import type { UpdateLongFormSchema } from "@/schema/content/long-form.schema";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
    ArrowLeft,
    Save,
    Send,
    GitCommitVertical,
    PanelLeftCloseIcon,
    TableOfContentsIcon,
    Archive
} from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger
} from "@/components/ui/tooltip";
import { ALLOWED } from "@/constant/long-form.constant";

export function EditLongFormHeader() {
    const { tocOpen, contentId, status } = useEditLongFormState();
    const { toggleToc } = useEditLongFormActions();
    const { handleSubmit } = useFormContext<UpdateLongFormSchema>();
    const { mutateAsync: updateLongForm, isPending } = useMutation(LongFormMutation.update());

    const submit = useCallback((status: ContentStatus) => {
        if (!contentId) return;
        void handleSubmit(async (values) => {
            await updateLongForm({ id: contentId, data: { ...values, status } });
        })();
    }, [handleSubmit, updateLongForm, contentId]);
    const operatBtns = useMemo(() => status ? ALLOWED[status] : [], [status]);
    return (
        <AppHeaderSlot className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Button
                    size="sm"
                    render={<Link href="/admin/content/long-form" />}
                    nativeButton={false}
                >
                    List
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
                <Button
                    size="sm"
                    render={<Link href="/admin/content/long-form/new" />}
                    nativeButton={false}
                >
                    New
                </Button>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <Button
                                size="sm"
                            >
                                {isPending ? <Spinner /> : <GitCommitVertical />}
                                <span className="hidden md:inline">
                                    {isPending ? "Submitting..." : "Submit"}
                                </span>
                            </Button>
                        }
                    />
                    <DropdownMenuContent align="end">
                        {operatBtns.includes("DRAFT") && (
                            <DropdownMenuItem
                                onClick={() => submit("DRAFT")}
                                disabled={isPending || !contentId}
                            >
                                <Save /> Save Draft
                            </DropdownMenuItem>
                        )}
                        {operatBtns.includes("PUBLISHED") && (
                            <DropdownMenuItem
                                onClick={() => submit("PUBLISHED")}
                                disabled={isPending || !contentId}>
                                <Send /> Publish
                            </DropdownMenuItem>
                        )}
                        {operatBtns.includes("ARCHIVED") && (
                            <DropdownMenuItem
                                onClick={() => submit("ARCHIVED")}
                                disabled={isPending || !contentId}>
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