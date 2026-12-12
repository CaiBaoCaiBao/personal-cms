"use client"
import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import {
    Plus, Trash, X, Search,
    CalendarRange, ArchiveArrowUp, Archive,
    ArrowUpWideNarrow, ArrowDownWideNarrow
} from "lucide-react";
import Link from "next/link";
import {
    useLongFormActions,
    useLongFormState,
} from "./context";
import { useCallback, useState } from "react";
import {
    InputGroup,
    InputGroupInput,
    InputGroupAddon,
} from "@/components/ui/input-group";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
    PopoverHeader,
    PopoverTitle
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useMutation } from "@tanstack/react-query";
import { LongFormMutation } from "@/mutation/long-form.mutation";
import { Spinner } from "@/components/ui/spinner";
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
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

export function LongFormHeader() {
    const { batch, selectedItems, dateRange, search, sortOrder } = useLongFormState();
    const {
        toggleBatch,
        clearSelectedItems,
        handleSelectDateRange,
        setKeyword,
        toggleSortOrder,
    } = useLongFormActions();
    const { mutateAsync: batchDelete, isPending: isDeleting } = useMutation(
        LongFormMutation.batchLogicDelete(),
    );
    const { mutateAsync: batchArchive, isPending: isArchiving } = useMutation(
        LongFormMutation.batchArchive(),
    );
    const [deleteOpen, setDeleteOpen] = useState(false);
    const busy = isDeleting || isArchiving;
    const noneSelected = selectedItems.length === 0;
    const hasDateRange = Boolean(dateRange?.from && dateRange?.to);

    const finishBatch = useCallback(() => {
        clearSelectedItems();
        toggleBatch();
    }, [clearSelectedItems, toggleBatch]);

    const handleCancelBatch = useCallback(() => {
        toggleBatch();
        clearSelectedItems();
    }, [toggleBatch, clearSelectedItems]);

    const onDeleteOpenChange = useCallback(
        (next: boolean) => {
            if (isDeleting) return;
            setDeleteOpen(next);
        },
        [isDeleting],
    );

    const handleDelete = useCallback(async () => {
        if (noneSelected) return;
        setDeleteOpen(false);
        try {
            await batchDelete(selectedItems);
            finishBatch();
        } catch {
            // onError toast already handled by mutation
        }
    }, [batchDelete, selectedItems, noneSelected, finishBatch]);

    const handleArchive = useCallback(async () => {
        if (noneSelected) return;
        try {
            await batchArchive(selectedItems);
            finishBatch();
        } catch {
            // onError toast already handled by mutation
        }
    }, [batchArchive, selectedItems, noneSelected, finishBatch]);

    return (
        <AppHeaderSlot className="justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
                <InputGroup className="max-w-48 sm:max-w-64 md:max-w-80">
                    <InputGroupAddon align="inline-start">
                        <Search />
                    </InputGroupAddon>
                    <InputGroupInput
                        placeholder="Search..."
                        value={search}
                        onChange={(e) => setKeyword(e.target.value)}
                    />
                </InputGroup>
                <Popover>
                    <PopoverTrigger
                        render={
                            <Button
                                variant={hasDateRange ? "secondary" : "outline"}
                                size="icon-sm"
                                aria-label="Select date range"
                                aria-pressed={hasDateRange}
                                title="Date range"
                            >
                                <CalendarRange />
                            </Button>
                        }
                    />
                    <PopoverContent className="w-auto" align="start">
                        <PopoverHeader className="text-center">
                            <PopoverTitle>Publish Date Range</PopoverTitle>
                        </PopoverHeader>
                        <Calendar
                            mode="range"
                            selected={dateRange}
                            onSelect={handleSelectDateRange}
                            numberOfMonths={2}
                            disabled={{ after: new Date() }}
                        />
                    </PopoverContent>
                </Popover>
                <Tooltip>
                    <TooltipTrigger
                        render={
                            <Button
                                variant="outline"
                                size="icon-sm"
                                onClick={toggleSortOrder}
                                aria-label={
                                    sortOrder === "asc"
                                        ? "Sort ascending"
                                        : "Sort descending"
                                }
                            >
                                {sortOrder === "asc"
                                    ? <ArrowUpWideNarrow />
                                    : <ArrowDownWideNarrow />}
                            </Button>
                        }
                    />
                    <TooltipContent>
                        {sortOrder === "asc" ? "Ascending" : "Descending"}
                    </TooltipContent>
                </Tooltip>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                {!batch ? (
                    <>
                        <Button
                            size="sm"
                            variant="outline"
                            render={<Link href="/admin/content/long-form/archive" />}
                            nativeButton={false}
                        >
                            <Archive />
                            <span className="hidden md:inline">Archive</span>
                        </Button>
                        <Button
                            size="sm"
                            render={<Link href="/admin/content/long-form/new" />}
                            nativeButton={false}
                        >
                            <Plus />
                            <span className="hidden md:inline">New Long Form</span>
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={toggleBatch}
                        >
                            <span className="hidden md:inline">Batch Action</span>
                            <span className="md:hidden">Batch</span>
                        </Button>
                    </>
                ) : (
                    <>
                        <span className="text-muted-foreground hidden text-sm tabular-nums sm:inline">
                            {selectedItems.length} selected
                        </span>
                        <AlertDialog open={deleteOpen} onOpenChange={onDeleteOpenChange}>
                            <AlertDialogTrigger
                                render={
                                    <Button
                                        size="sm"
                                        variant="destructive"
                                        disabled={noneSelected || busy}
                                        aria-busy={isDeleting}
                                    >
                                        {isDeleting ? <Spinner /> : <Trash />}
                                        <span className="hidden md:inline">
                                            {isDeleting ? "Deleting..." : "Delete"}
                                        </span>
                                    </Button>
                                }
                            />
                            <AlertDialogContent size="sm">
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Move {selectedItems.length} long form
                                        {selectedItems.length === 1 ? "" : "s"} to trash?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        You can restore them from trash within 30 days.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                        variant="destructive"
                                        onClick={handleDelete}
                                        disabled={isDeleting}
                                    >
                                        <Trash />
                                        <span className="hidden md:inline">Move to trash</span>
                                        <span className="md:hidden">Move</span>
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={handleArchive}
                            disabled={noneSelected || busy}
                            aria-busy={isArchiving}
                        >
                            {isArchiving ? <Spinner /> : <ArchiveArrowUp />}
                            <span className="hidden md:inline">
                                {isArchiving ? "Archiving..." : "Archive"}
                            </span>
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleCancelBatch}
                            disabled={busy}
                        >
                            <X />
                            <span className="hidden md:inline">Cancel</span>
                        </Button>
                    </>
                )}
            </div>
        </AppHeaderSlot>
    )
}
