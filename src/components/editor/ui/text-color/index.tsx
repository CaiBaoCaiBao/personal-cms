"use client";

import { ColorForm } from "./form";
import { ColorPanelShell } from "./shell";
import { useColorPanel } from "./use-color-panel";

export function ColorPanel() {
    const {
        open,
        isMobile,
        textColor,
        highlightColor,
        anchor,
        close,
        onTextColor,
        onHighlightColor,
        onClearText,
        onClearHighlight,
    } = useColorPanel();

    return (
        <ColorPanelShell open={open} isMobile={isMobile} anchor={anchor} onClose={close}>
            <ColorForm
                textColor={textColor}
                highlightColor={highlightColor}
                onTextColor={onTextColor}
                onHighlightColor={onHighlightColor}
                onClearText={onClearText}
                onClearHighlight={onClearHighlight}
            />
        </ColorPanelShell>
    );
}
