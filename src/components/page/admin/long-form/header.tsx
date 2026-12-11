"use client"
import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import {
    Plus, Trash, X, Search,
    CalendarRange, ArchiveArrowUp,
    ArrowUpWideNarrow,ArrowDownWideNarrow
} from "lucide-react";
import Link from "next/link";
import {
    useLongFormActions,
    useLongFormState,
} from "./context";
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

export function LongFormHeader() {
    const { batch, selectedItems, dateRange, search, sortOrder } = useLongFormState();
    const {
        toggleBatch,
        clearSelectedItems,
        handleSelectDateRange,
        setKeyword,
        toggleSortOrder,
    } = useLongFormActions();

    const handleCancelBatch = useCallback(() => {
        toggleBatch();
        clearSelectedItems();
    }, [toggleBatch, clearSelectedItems]);

    const handleDelete = useCallback(() => {
        console.log(selectedItems);
    }, [selectedItems]);

    return (
        <AppHeaderSlot className="flex justify-between">
            <div className="flex items-center gap-2">
                <InputGroup>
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
                            <Button variant="outline" size="icon-sm">
                                <CalendarRange />
                            </Button>
                        }
                    />
                    <PopoverContent className="w-auto">
                        <PopoverHeader>
                            <PopoverTitle>Select Date Range</PopoverTitle>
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
                <Button variant="outline" size="icon-sm" onClick={toggleSortOrder}>
                    {sortOrder === "asc" ? <ArrowUpWideNarrow /> : <ArrowDownWideNarrow />}
                </Button>
            </div>
            <div className="flex items-center gap-2">
                {!batch ? (
                    <>
                        <Button
                            size="sm"
                            render={<Link href="/admin/content/long-form/new" />}
                            nativeButton={false}
                        >
                            <Plus /><span className="hidden md:inline">New Long Form</span>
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
                        <Button
                            size="sm"
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={selectedItems.length === 0}
                        >
                            <Trash />
                            <span className="hidden md:inline">Delete</span>
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={handleDelete}
                            disabled={selectedItems.length === 0}
                        >
                            <ArchiveArrowUp />
                            <span className="hidden md:inline">Archive</span>
                        </Button>
                        <Button
                            size="sm"
                            onClick={handleCancelBatch}
                        >
                            <X />
                            <span className="hidden md:inline">Cancel Batch</span>
                        </Button>
                    </>
                )}
            </div>
        </AppHeaderSlot>
    )
}
