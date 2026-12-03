"use client";
import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import {
    ArrowLeft,
    Save,
    Send,
    GitCommitVertical
} from "lucide-react";
import Link from "next/link";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { useNewLongFormActions, ContentStatus } from "./context";
import { useCallback } from "react";

export function NewLongFormHeader() {
    const { setContentStatus, getContent } = useNewLongFormActions();

    const handleSubmit = useCallback((status: ContentStatus) => {
        setContentStatus(status);
        const { html, json } = getContent();
        console.log(html, json, status);
    }, [setContentStatus, getContent]);

    return (
        <AppHeaderSlot className="flex items-center justify-between">
            <div>
                <Button
                    variant="outline"
                    size="sm"
                    render={<Link href="/admin/content/long-form" />}
                    nativeButton={false}
                >
                    <ArrowLeft /><span className="hidden md:inline">Back</span>
                </Button>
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