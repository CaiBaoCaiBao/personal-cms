"use client";

import { useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export type LinkFormProps = {
    url: string;
    error: string | null;
    isLink: boolean;
    openHref?: string;
    onUrlChange: (value: string) => void;
    onClose: () => void;
    onApply: () => void;
    onRemove: () => void;
};

export function LinkForm({
    url,
    error,
    isLink,
    openHref,
    onUrlChange,
    onClose,
    onApply,
    onRemove,
}: LinkFormProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const node = inputRef.current;
        if (!node) return;
        node.focus();
        node.select();
    }, []);

    return (
        <form
            data-slot="editor-link-panel"
            className="flex flex-col gap-2 p-2"
            onSubmit={(event) => {
                event.preventDefault();
                onApply();
            }}
            onKeyDown={(event) => {
                if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    onClose();
                }
            }}
        >
            <Input
                ref={inputRef}
                autoFocus
                value={url}
                placeholder="https://"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "link-panel-error" : undefined}
                onChange={(event) => onUrlChange(event.target.value)}
            />
            {error ? (
                <p id="link-panel-error" className="text-xs text-destructive">
                    {error}
                </p>
            ) : null}
            <div className="flex flex-wrap justify-end gap-2">
                {isLink && (
                    <>
                        {openHref ? (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => window.open(openHref, "_blank", "noopener,noreferrer")}
                            >
                                打开
                            </Button>
                        ) : null}
                        <Button type="button" variant="outline" onClick={onRemove}>
                            移除
                        </Button>
                    </>
                )}
                <Button type="submit">应用</Button>
            </div>
        </form>
    );
}
