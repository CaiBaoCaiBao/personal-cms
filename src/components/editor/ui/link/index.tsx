"use client";

import { LinkForm } from "./form";
import { LinkPanelShell } from "./shell";
import { useLinkPanel } from "./use-link-panel";

export function LinkPanel() {
    const {
        open,
        isLink,
        isMobile,
        url,
        error,
        coords,
        openHref,
        close,
        apply,
        remove,
        onUrlChange,
    } = useLinkPanel();

    return (
        <LinkPanelShell open={open} isMobile={isMobile} coords={coords} onClose={close}>
            <LinkForm
                url={url}
                error={error}
                isLink={isLink}
                openHref={openHref}
                onUrlChange={onUrlChange}
                onClose={close}
                onApply={apply}
                onRemove={remove}
            />
        </LinkPanelShell>
    );
}
