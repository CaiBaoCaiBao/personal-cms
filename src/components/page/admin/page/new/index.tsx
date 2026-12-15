"use client";

import Editor from "@/components/editor";
import { SmoothScrollArea } from "@/components/lenis/smooth-scroll-area";
import { Textarea } from "@/components/ui/textarea";

export function NewPage() {
    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <SmoothScrollArea>
                <Editor.Root>
                    <Editor.Body className="typeset typeset-docs px-2" />
                    <Editor.FloatingMenu />
                </Editor.Root>
            </SmoothScrollArea>
        </div>
    );
}
