"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogClose
} from "@/components/ui/dialog";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { SeoForm } from "./seo-form";

interface Props {
    open: boolean;
    onChangeOpen: (open: boolean) => void;
    onConfirm: () => void;
}

export function PublishPanel({ open, onChangeOpen, onConfirm }: Props) {
    const isMobile = useIsMobile();

    if (!isMobile) {
        return (
            <Dialog open={open} onOpenChange={onChangeOpen}>
                <DialogContent showCloseButton={false}>
                    <SeoForm />
                    <DialogFooter>
                        <DialogClose
                            render={
                                <Button variant="outline" size="sm">
                                    Cancel
                                </Button>
                            }
                        />
                        <Button size="sm" onClick={onConfirm}>
                            Confirm
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        )
    }
    return (
        <Drawer open={open} onOpenChange={onChangeOpen}>

        </Drawer>
    )
}