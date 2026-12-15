"use client";
import Editor from "@/components/editor";
export function NewPage() {
    return (<div className="h-[200vh]">
        <Editor.Root className="px-2 typeset typeset-docs" >
            <Editor.Body />
            <Editor.FloatingMenu />
        </Editor.Root>
    </div>)
}