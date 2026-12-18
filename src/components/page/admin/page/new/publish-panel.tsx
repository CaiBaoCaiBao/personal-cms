"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogClose,
} from "@/components/ui/dialog";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { SeoForm } from "./seo-form";
import { usePageState, usePageAction } from "./context";

interface Props {
    open: boolean;
    onChangeOpen: (open: boolean) => void;
}

export function PublishPanel({ open, onChangeOpen }: Props) {
    const isMobile = useIsMobile();
    const { isPending, status } = usePageState();
    const { submitPage } = usePageAction();
    const publishing = isPending && status === "published";

    const cancelButton = (
        <Button variant="outline" size="sm" disabled={isPending}>
            Cancel
        </Button>
    );

    const confirmButton = (
        <Button
            size="sm"
            disabled={isPending}
            onClick={() => submitPage("published")}
        >
            {publishing ? <Spinner /> : null}
            {publishing ? "Publishing..." : "Confirm"}
        </Button>
    );

    if (!isMobile) {
        return (
            <Dialog open={open} onOpenChange={onChangeOpen}>
                <DialogContent showCloseButton={false}>
                    <SeoForm />
                    <DialogFooter>
                        <DialogClose render={cancelButton} />
                        {confirmButton}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <Drawer
            open={open}
            onOpenChange={onChangeOpen}
            showSwipeHandle
        >
            <DrawerContent>
                <DrawerHeader>
                    <DrawerTitle>Publish</DrawerTitle>
                    <DrawerDescription>
                        Review SEO and path before publishing
                    </DrawerDescription>
                </DrawerHeader>
                <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
                    <SeoForm />
                </div>
                <DrawerFooter className="flex-row justify-end gap-2">
                    <DrawerClose render={cancelButton} />
                    {confirmButton}
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}
