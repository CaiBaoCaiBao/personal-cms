"use client";
import { useIsMobile } from "@/hooks/use-mobile";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    DialogClose
} from "@/components/ui/dialog";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerDescription,
    DrawerFooter
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { SeoForm } from "./seo-form";
import {
    useContextActions,
    useContextState,
} from "./context";
import { Spinner } from "@/components/ui/spinner";

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function SeoPanel({
    open, onOpenChange
}: Props) {
    const isMobile = useIsMobile();
    const actions = useContextActions();
    const state = useContextState();
    const isPublishing = actions.isPending && state.status === "published";
    if (!isMobile) {
        return (
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent
                    showCloseButton={false}
                    className="flex max-h-[min(90vh,42rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg"
                >
                    <DialogHeader className="gap-1.5 border-b px-5 py-4 pr-12">
                        <DialogTitle>SEO</DialogTitle>
                        <DialogDescription>
                            Set how this page appears in search results.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                        <SeoForm />
                    </div>
                    <DialogFooter className="mx-0 mb-0 rounded-none">
                        <DialogClose render={
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={actions.isPending}
                            >
                                Cancel
                            </Button>
                        } />
                        <Button
                            size="sm"
                            onClick={actions.handlePublish}
                            disabled={actions.isPending}
                        >
                            {isPublishing ? (<><Spinner />Publishing...</>) : "Save"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        )
    }
    return (
        <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
            <DrawerContent>
                <DrawerHeader className="gap-1 px-4 pt-3 pb-3 text-left">
                    <DrawerTitle>SEO</DrawerTitle>
                    <DrawerDescription>
                        Set how this page appears in search results.
                    </DrawerDescription>
                </DrawerHeader>
                <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
                    <SeoForm />
                </div>
                <DrawerFooter className="flex-row justify-end gap-2 border-t p-4">
                    <DrawerClose render={
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={actions.isPending}
                        >
                            Cancel
                        </Button>
                    } />
                    <Button
                        size="sm"
                        onClick={actions.handlePublish}
                        disabled={actions.isPending}
                    >
                        {isPublishing ? (<><Spinner />Publishing...</>) : "Save"}
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    )
}
