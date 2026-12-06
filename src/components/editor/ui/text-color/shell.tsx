"use client";

import type { ReactNode } from "react";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Popover, PopoverContent } from "@/components/ui/popover";
import type { ColorPanelAnchor } from "./coords";

type ColorPanelShellProps = {
    open: boolean;
    isMobile: boolean;
    anchor: ColorPanelAnchor;
    onClose: () => void;
    children: ReactNode;
};

export function ColorPanelShell({
    open,
    isMobile,
    anchor,
    onClose,
    children,
}: ColorPanelShellProps) {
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
                data-slot="editor-color-panel"
                data-not-typeset=""
                anchor={anchor}
                positionMethod="fixed"
                side="bottom"
                align="start"
                sideOffset={8}
                className="w-auto gap-0 p-0"
                initialFocus={false}
                finalFocus={false}
                onMouseDown={(event) => event.preventDefault()}
            >
                {children}
            </PopoverContent>
        </Popover>
    );
}
