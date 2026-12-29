"use client";
import { AppHeaderSlot } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import {
    ArrowLeft,
    Save,
    Send
} from "lucide-react";
import Link from "next/link";
import {
    useContextDispatch,
    useContextActions,
    useContextState
} from "./context";
import { Spinner } from "@/components/ui/spinner";

export function PageHeader() {
    const state = useContextState();
    const dispatch = useContextDispatch();
    const actions = useContextActions();
    return (
        <AppHeaderSlot className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Button
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/admin/content/page" />}
                    variant="outline"
                >
                    <ArrowLeft />
                    <span className="sr-only sm:not-sr-only">Back to List</span>
                </Button>
            </div>
            <div className="flex items-center gap-2">
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={actions.handleDraft}
                    disabled={actions.isPending}
                >
                    {actions.isPending && state.status === "draft" ? <Spinner /> : <Save />}
                    <span className="sr-only sm:not-sr-only">
                        {actions.isPending && state.status === "draft" ? "Saving" : "Save Draft" }
                    </span>
                </Button>
                <Button
                    size="sm"
                    onClick={() => dispatch({ type: "setSeoOpen", seoOpen: true })}
                    disabled={actions.isPending}
                >
                    <Send />
                    <span className="sr-only sm:not-sr-only">Publish</span>
                </Button>
            </div>
        </AppHeaderSlot>
    )
}