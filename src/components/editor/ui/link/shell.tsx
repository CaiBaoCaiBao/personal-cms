"use client";

import type { ReactNode } from "react";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Popover, PopoverContent } from "@/components/ui/popover";
import type { LinkPanelAnchor } from "./coords";

type LinkPanelShellProps = {
    open: boolean;
    isMobile: boolean;
    anchor: LinkPanelAnchor;
    onClose: () => void;
    children: ReactNode;
};

export function LinkPanelShell({
    open,
    isMobile,
    anchor,
    onClose,
    children,
}: LinkPanelShellProps) {
    if (isMobile) {
        return (
            <Drawer showSwipeHandle open={open} onOpenChange={(next) => !next && onClose()}>
                <DrawerContent>{open ? children : null}</DrawerContent>
            </Drawer>
        );
    }

    return (
        <Popover open={open} onOpenChange={(next) => !next && onClose()}>
            <PopoverContent
                data-slot="editor-link-panel"
                data-not-typeset=""
                anchor={anchor}
                positionMethod="fixed"
                side="bottom"
                align="start"
                sideOffset={8}
                className="w-72 p-0"
                initialFocus={false}
                finalFocus={false}
                onMouseDown={(event) => {
                    if (event.target instanceof HTMLInputElement) return;
                    event.preventDefault();
                }}
            >
                {children}
            </PopoverContent>
        </Popover>
    );
}
