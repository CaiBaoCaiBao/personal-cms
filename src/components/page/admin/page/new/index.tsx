"use client";

import Editor from "@/components/editor";
import { SmoothScrollArea } from "@/components/lenis/smooth-scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function NewPage() {
    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <SmoothScrollArea>
                <div className="mx-auto w-full max-w-3xl space-y-2 px-6 pb-24 pt-14 sm:px-8 md:px-10 md:pb-32 lg:pb-40">
                    <Textarea
                        aria-label="Title"
                        placeholder="Untitled"
                        rows={1}
                        className={cn(
                            "field-sizing-content min-h-[2.75rem] w-full resize-none rounded-none border-0 bg-transparent px-0 py-1 shadow-none",
                            "font-heading text-3xl font-semibold leading-[1.2] tracking-tight md:text-4xl",
                            "placeholder:text-muted-foreground/30",
                            "focus-visible:border-transparent focus-visible:outline-none focus-visible:ring-0",
                            "dark:bg-transparent",
                        )}
                        autoComplete="off"
                    />
                    <Editor.Root>
                        <Editor.Body />
                        <Editor.FloatingMenu />
                    </Editor.Root>
                </div>
            </SmoothScrollArea>
        </div>
    );
}
