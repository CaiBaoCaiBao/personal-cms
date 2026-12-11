"use client";
import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import {
    ArrowLeft,
    Save,
    Send,
    GitCommitVertical,
    PanelLeftCloseIcon,
    TableOfContentsIcon,
} from "lucide-react";
import Link from "next/link";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger
} from "@/components/ui/tooltip";
import {
    useNewLongFormActions,
    useNewLongFormState,
} from "./context";
import { type ContentStatus } from "@/type/globals.type";
import { useCallback } from "react";
import { LongFormMutation } from "@/mutation/long-form.mutation";
import { useMutation } from "@tanstack/react-query";
import { Spinner } from "@/components/ui/spinner";
import { useFormContext } from "react-hook-form";
import type { CreateLongFormSchema } from "@/schema/content/long-form.schema";
import { useRouter } from "next/navigation";

export function NewLongFormHeader() {
    const { tocOpen } = useNewLongFormState();
    const { toggleToc } = useNewLongFormActions();
    const { handleSubmit, reset } = useFormContext<CreateLongFormSchema>();
    const { mutateAsync: createLongForm, isPending } = useMutation(LongFormMutation.create());
    const router = useRouter();

    const submit = useCallback((status: ContentStatus) => {
        void handleSubmit(async (values) => {
            const slug = await createLongForm({ ...values, status });
            reset({
                title: "",
                type: "LONGFORM",
                status: "DRAFT",
                htmlBody: "",
                jsonBody: { type: "doc", content: [] },
            });
            router.push(`/admin/content/long-form/edit/${slug}`);
        })();
    }, [handleSubmit, createLongForm, router, reset]);

    return (
        <AppHeaderSlot className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    render={<Link href="/admin/content/long-form" />}
                    nativeButton={false}
                >
                    <ArrowLeft /><span className="hidden md:inline">Back</span>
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
            <div>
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
                        <DropdownMenuItem onClick={() => submit("DRAFT")} disabled={isPending}>
                            <Save /> <span className="hidden md:inline">Save Draft</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => submit("PUBLISHED")} disabled={isPending}>
                            <Send /> <span className="hidden md:inline">Publish</span>
                        </DropdownMenuItem>
                        {/* <DropdownMenuItem disabled onClick={() => setContentStatus("scheduled")}>
                            <Clock /> <span className="hidden md:inline">Schedule</span>
                        </DropdownMenuItem> */}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </AppHeaderSlot>
    )
}