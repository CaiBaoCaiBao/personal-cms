"use client";

import type { ReactNode, RefObject } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon, XIcon } from "lucide-react";
import { cn } from "@/lib";

type FindAndReplacePanelProps = {
    panelRef: RefObject<HTMLDivElement | null>;
    replaceOpen: boolean;
    onToggleReplace: () => void;
    onClose: () => void;
    children: ReactNode;
};

export function FindAndReplacePanel({
    panelRef,
    replaceOpen,
    onToggleReplace,
    onClose,
    children,
}: FindAndReplacePanelProps) {
    return (
        <div
            ref={panelRef}
            data-not-typeset
            className="find-and-replace fixed z-50 flex w-[min(26rem,calc(100%-1.5rem))] max-w-[calc(100vw-1rem)] items-start gap-1 rounded-lg border bg-background p-1.5 shadow-md md:max-w-none"
        >
            <Button
                className="mt-0.5 shrink-0"
                onClick={onToggleReplace}
                size="icon-sm"
                variant="ghost"
                aria-expanded={replaceOpen}
                aria-label="Toggle replace"
            >
                <ArrowRightIcon
                    className={cn("transition-transform", replaceOpen ? "rotate-90" : "")}
                />
            </Button>
            <div className="min-w-0 flex-1 space-y-2">{children}</div>
            <Button
                className="mt-0.5 shrink-0"
                onClick={onClose}
                size="icon-sm"
                variant="ghost"
                aria-label="Close find and replace"
            >
                <XIcon />
            </Button>
        </div>
    );
}
