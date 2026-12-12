"use client";

import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Editor } from "@/components/editor";
import { ToC } from "@/components/toc";
import { LongFormQuery } from "@/query/long-form.query";
import { LongFormMutation } from "@/mutation/long-form.mutation";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn, formatDate } from "@/lib";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
    ArchiveRestore,
    ArrowLeft,
    PanelLeftCloseIcon,
    TableOfContentsIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { TocItem } from "@/components/editor/type";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

const LONG_FORM_TITLE_TOC_ID = "long-form-archive-title";

interface Props {
    slug: string;
}

export function LongFormArchiveView({ slug }: Props) {
    const router = useRouter();
    const isMobile = useIsMobile();
    const [tocOpen, setTocOpen] = useState(false);
    const [toc, setToc] = useState<TocItem[]>([]);
    const { data, isError, error, isFetching, isPending } = useQuery(
        LongFormQuery.editItem(slug),
    );
    const { mutateAsync: restoreLongForm, isPending: isRestoring } = useMutation(
        LongFormMutation.batchRestore(),
    );

    useEffect(() => {
        if (isMobile) setTocOpen(false);
        else setTocOpen(true);
    }, [isMobile]);

    useEffect(() => {
        // Wait for refetch after invalidate so stale non-ARCHIVED cache
        // does not bounce the user back to the edit page.
        if (!data || isPending || isFetching) return;
        if (data.status !== "ARCHIVED") {
            router.replace(`/admin/content/long-form/edit/${slug}`);
        }
    }, [data, isPending, isFetching, router, slug]);

    const toggleToc = useCallback(() => {
        setTocOpen((open) => !open);
    }, []);

    const handleRestore = useCallback(async () => {
        if (!data?.id) return;
        try {
            await restoreLongForm([data.id]);
            router.replace(`/admin/content/long-form/edit/${slug}`);
        } catch {
            // onError toast already handled by mutation
        }
    }, [data?.id, restoreLongForm, router, slug]);

    const title = data?.title?.trim() ? data.title : "Untitled";

    return (
        <>
            <AppHeaderSlot className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Button
                        size="sm"
                        variant="outline"
                        render={<Link href="/admin/content/long-form/archive" />}
                        nativeButton={false}
                    >
                        <ArrowLeft />
                        <span className="hidden md:inline">Back</span>
                    </Button>
                    <Tooltip>
                        <TooltipTrigger
                            render={
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    aria-label={
                                        tocOpen
                                            ? "Close table of contents"
                                            : "Open table of contents"
                                    }
                                    aria-pressed={tocOpen}
                                    onClick={toggleToc}
                                >
                                    {tocOpen ? (
                                        <PanelLeftCloseIcon />
                                    ) : (
                                        <TableOfContentsIcon />
                                    )}
                                    <span className="hidden md:inline">Contents</span>
                                </Button>
                            }
                        />
                        <TooltipContent>
                            {tocOpen ? "Hide contents" : "Show contents"}
                        </TooltipContent>
                    </Tooltip>
                </div>
                <Button
                    size="sm"
                    onClick={handleRestore}
                    disabled={!data?.id || isRestoring || data.status !== "ARCHIVED"}
                    aria-busy={isRestoring}
                >
                    {isRestoring ? <Spinner /> : <ArchiveRestore />}
                    <span className="hidden md:inline">
                        {isRestoring ? "Restoring..." : "Restore"}
                    </span>
                </Button>
            </AppHeaderSlot>

            {!data && isError ? (
                <div className="text-destructive p-6" role="alert">
                    Failed to load content: {error.message}
                </div>
            ) : !data ? (
                <div className="text-muted-foreground p-6" role="status">
                    Loading...
                </div>
            ) : data.status !== "ARCHIVED" ? (
                <div className="text-muted-foreground p-6" role="status">
                    Redirecting to editor...
                </div>
            ) : (
                <div className="flex min-h-0 flex-1 overflow-hidden">
                    <ToC.Root open={tocOpen} onOpenChange={setTocOpen}>
                        <ToC.Header>On this Page</ToC.Header>
                        <ToC.Content
                            title={title}
                            titleId={LONG_FORM_TITLE_TOC_ID}
                            toc={toc}
                        />
                    </ToC.Root>
                    <div
                        data-editor-scroll
                        className="min-h-0 min-w-0 flex-1 overflow-y-auto"
                    >
                        <article className="mx-auto w-full max-w-3xl space-y-2 px-6 pb-24 pt-10 sm:px-8 md:px-10 md:pb-32 lg:pb-40">
                            <h1
                                id={LONG_FORM_TITLE_TOC_ID}
                                data-toc-id={LONG_FORM_TITLE_TOC_ID}
                                className={cn(
                                    "font-heading text-3xl font-semibold leading-[1.2] tracking-tight md:text-4xl",
                                )}
                            >
                                {title}
                            </h1>
                            <p className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                                {data.archivedAt && (
                                    <span className="tabular-nums">
                                        Archived{" "}
                                        {formatDate(
                                            new Date(data.archivedAt),
                                            "YYYY-MM-DD HH:mm",
                                        )}
                                    </span>
                                )}
                                {data.archivedAt && data.publishedAt && (
                                    <span className="text-border" aria-hidden>
                                        ·
                                    </span>
                                )}
                                {data.publishedAt && (
                                    <span className="tabular-nums">
                                        Published{" "}
                                        {formatDate(
                                            new Date(data.publishedAt),
                                            "YYYY-MM-DD HH:mm",
                                        )}
                                    </span>
                                )}
                            </p>
                            <Editor.Root
                                className="min-h-[40vh]"
                                contentClassName="min-h-[40vh]"
                                editable={false}
                                setToc={setToc}
                                content={data.body}
                            >
                                <Editor.Body className="min-h-[40vh]" />
                            </Editor.Root>
                        </article>
                    </div>
                </div>
            )}
        </>
    );
}
