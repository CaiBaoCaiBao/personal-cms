"use client";

import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import type { LinkPanelCoords } from "./coords";

type LinkPanelShellProps = {
    open: boolean;
    isMobile: boolean;
    coords: LinkPanelCoords;
    onClose: () => void;
    children: ReactNode;
};

export function LinkPanelShell({
    open,
    isMobile,
    coords,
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

    if (!open || typeof document === "undefined") return null;

    return createPortal(
        <div
            className="fixed z-50 w-72 rounded-md border bg-popover text-popover-foreground shadow-lg"
            style={{
                top: coords.top,
                left: coords.left,
                transform: coords.placeAbove ? "translateY(-100%)" : undefined,
            }}
            onMouseDown={(event) => {
                if (event.target instanceof HTMLInputElement) return;
                event.preventDefault();
            }}
        >
            {children}
        </div>,
        document.body,
    );
}
