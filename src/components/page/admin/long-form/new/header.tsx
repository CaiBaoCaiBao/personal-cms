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
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
    useNewLongFormActions,
    useNewLongFormState,
    ContentStatus,
} from "./context";
import { useCallback } from "react";

export function NewLongFormHeader() {
    const { tocOpen } = useNewLongFormState();
    const { setContentStatus, getContent, toggleToc } = useNewLongFormActions();

    const handleSubmit = useCallback((status: ContentStatus) => {
        setContentStatus(status);
        const { html, json } = getContent();
        console.log(html, json, status);
    }, [setContentStatus, getContent]);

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
                            <Button size="sm">
                                <GitCommitVertical /> <span className="hidden md:inline">Submit</span>
                            </Button>
                        }
                    />
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleSubmit("draft")}>
                            <Save /> <span className="hidden md:inline">Save Draft</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleSubmit("published")}>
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