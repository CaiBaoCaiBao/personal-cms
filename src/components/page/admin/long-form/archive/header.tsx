"use client"
import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import {
    X, Search, ArrowLeft,
    CalendarRange, ArchiveRestore,
    ArrowUpWideNarrow, ArrowDownWideNarrow
} from "lucide-react";
import Link from "next/link";
import {
    useLongFormActions,
    useLongFormState,
} from "../context";
import { useCallback } from "react";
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
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

export function LongFormArchiveHeader() {
    const { batch, selectedItems, dateRange, search, sortOrder } = useLongFormState();
    const {
        toggleBatch,
        clearSelectedItems,
        handleSelectDateRange,
        setKeyword,
        toggleSortOrder,
    } = useLongFormActions();
    const { mutateAsync: batchRestore, isPending: isRestoring } = useMutation(
        LongFormMutation.batchRestore(),
    );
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

    const handleRestore = useCallback(async () => {
        if (noneSelected) return;
        try {
            await batchRestore(selectedItems);
            finishBatch();
        } catch {
            // onError toast already handled by mutation
        }
    }, [batchRestore, selectedItems, noneSelected, finishBatch]);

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
                                aria-label="Select archive date range"
                                aria-pressed={hasDateRange}
                                title="Archive date range"
                            >
                                <CalendarRange />
                            </Button>
                        }
                    />
                    <PopoverContent className="w-auto" align="start">
                        <PopoverHeader className="text-center">
                            <PopoverTitle>Archive Date Range</PopoverTitle>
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
                            render={<Link href="/admin/content/long-form" />}
                            nativeButton={false}
                        >
                            <ArrowLeft />
                            <span className="hidden md:inline">Back</span>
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
                        <Button
                            size="sm"
                            onClick={handleRestore}
                            disabled={noneSelected || isRestoring}
                            aria-busy={isRestoring}
                        >
                            {isRestoring ? <Spinner /> : <ArchiveRestore />}
                            <span className="hidden md:inline">
                                {isRestoring ? "Restoring..." : "Restore"}
                            </span>
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleCancelBatch}
                            disabled={isRestoring}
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
