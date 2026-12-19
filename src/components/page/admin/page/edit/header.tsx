"use client";

import { useState } from "react";
import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import {
    ArrowLeft,
    Save,
    Send,
    Archive,
    PanelLeftCloseIcon,
    TableOfContentsIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
    usePageState,
    usePageAction,
} from "@/components/page/admin/page/edit/context";
import { useFormContext } from "react-hook-form";
import type { PageSchema } from "@/lib/schema/conent/page.schema";
import { Spinner } from "@/components/ui/spinner";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function Header() {
    const router = useRouter();
    const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false);
    const { tocOpen, isPending, status, savedStatus } = usePageState();
    const { toggleToc, setPublishOpen, setStatus, submitPage, archivePage } =
        usePageAction();
    const { setValue, formState } = useFormContext<PageSchema>();
    const { isDirty } = formState;

    const saving =
        isPending && (status === "draft" || status === "published");
    const archiving = isPending && status === "archived";
    const isDraft = savedStatus === "draft";
    const isPublished = savedStatus === "published";

    const handleArchiveClick = () => {
        if (isDirty) {
            setArchiveConfirmOpen(true);
            return;
        }
        archivePage();
    };

    return (
        <>
            <AppHeaderSlot className="justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => router.back()}
                    >
                        <ArrowLeft />
                        <span className="hidden sm:inline">Back</span>
                    </Button>
                    <Button
                        size="icon-sm"
                        variant="outline"
                        onClick={toggleToc}
                    >
                        {tocOpen ? (
                            <PanelLeftCloseIcon />
                        ) : (
                            <TableOfContentsIcon />
                        )}
                    </Button>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    {isDraft && (
                        <>
                            <Button
                                aria-label="Save Draft"
                                size="sm"
                                variant="secondary"
                                disabled={isPending}
                                onClick={() => submitPage("draft")}
                            >
                                {saving && status === "draft" ? (
                                    <Spinner />
                                ) : (
                                    <Save />
                                )}
                                <span className="hidden sm:inline">
                                    {saving && status === "draft"
                                        ? "Saving..."
                                        : "Save Draft"}
                                </span>
                            </Button>
                            <Button
                                aria-label="Publish"
                                disabled={isPending}
                                size="sm"
                                onClick={() => {
                                    setPublishOpen(true);
                                    setStatus("published");
                                    setValue("content.status", "published", {
                                        shouldDirty: true,
                                    });
                                }}
                            >
                                <Send />
                                <span className="hidden sm:inline">
                                    Publish
                                </span>
                            </Button>
                        </>
                    )}

                    {isPublished && (
                        <>
                            <Button
                                aria-label="Save"
                                size="sm"
                                variant="secondary"
                                disabled={isPending}
                                onClick={() => submitPage("published")}
                            >
                                {saving && status === "published" ? (
                                    <Spinner />
                                ) : (
                                    <Save />
                                )}
                                <span className="hidden sm:inline">
                                    {saving && status === "published"
                                        ? "Saving..."
                                        : "Save"}
                                </span>
                            </Button>
                            <Button
                                aria-label="Archive"
                                size="sm"
                                variant="outline"
                                disabled={isPending}
                                onClick={handleArchiveClick}
                            >
                                {archiving ? <Spinner /> : <Archive />}
                                <span className="hidden sm:inline">
                                    {archiving ? "Archiving..." : "Archive"}
                                </span>
                            </Button>
                        </>
                    )}
                </div>
            </AppHeaderSlot>

            <AlertDialog
                open={archiveConfirmOpen}
                onOpenChange={setArchiveConfirmOpen}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>确认归档？</AlertDialogTitle>
                        <AlertDialogDescription>
                            当前有未保存的更改。归档不会保存这些更改，将按已发布版本归档。
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isPending}>
                            取消
                        </AlertDialogCancel>
                        <AlertDialogAction
                            disabled={isPending}
                            onClick={() => {
                                setArchiveConfirmOpen(false);
                                archivePage();
                            }}
                        >
                            仍要归档
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
