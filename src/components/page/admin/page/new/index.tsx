"use client";

import Editor from "@/components/editor";
import { SmoothScrollArea } from "@/components/lenis/smooth-scroll-area";

export function NewPage() {
    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <SmoothScrollArea>
                <div className="h-[200vh]">
                    <Editor.Root className="px-2 typeset typeset-docs">
                        <Editor.Body />
                        <Editor.FloatingMenu />
                    </Editor.Root>
                </div>
            </SmoothScrollArea>
        </div>
    );
}
