"use client";

import type { ReactNode } from "react";
import { HIGHLIGHT_COLORS, TEXT_COLORS } from "../../constant";
import { cn } from "cn";

type ColorFormProps = {
    textColor: string | null | undefined;
    highlightColor: string | null | undefined;
    onTextColor: (color: string) => void;
    onHighlightColor: (color: string) => void;
    onClearText: () => void;
    onClearHighlight: () => void;
};

function SwatchButton({
    label,
    active,
    onClick,
    children,
}: {
    label: string;
    active?: boolean;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            aria-label={label}
            aria-pressed={active}
            onMouseDown={(event) => event.preventDefault()}
            onClick={onClick}
            className={cn(
                "flex size-7 items-center justify-center rounded-md hover:bg-accent",
                active && "bg-accent",
            )}
        >
            {children}
        </button>
    );
}

function ColorDot({ color, active }: { color: string; active: boolean }) {
    return (
        <span
            aria-hidden
            className={cn(
                "size-4 rounded-full ring-1 ring-foreground/20",
                active && "ring-2 ring-foreground",
            )}
            style={{ backgroundColor: color }}
        />
    );
}

function ClearDot() {
    return (
        <span aria-hidden className="relative flex size-4 items-center justify-center rounded-full ring-1 ring-foreground/25">
            <span className="h-px w-3 rotate-45 bg-foreground/55" />
        </span>
    );
}

function ColorRow({
    label,
    activeColor,
    colors,
    clearLabel,
    onPick,
    onClear,
}: {
    label: string;
    activeColor: string | null | undefined;
    colors: readonly { id: string; label: string; color: string }[];
    clearLabel: string;
    onPick: (color: string) => void;
    onClear: () => void;
}) {
    return (
        <div className="flex flex-col gap-1">
            <p className="px-1 text-xs font-medium text-muted-foreground">{label}</p>
            <div className="flex" role="group" aria-label={label}>
                <SwatchButton label={clearLabel} active={activeColor === null} onClick={onClear}>
                    <ClearDot />
                </SwatchButton>
                {colors.map((color) => (
                    <SwatchButton
                        key={color.id}
                        label={color.label}
                        active={activeColor === color.color}
                        onClick={() => onPick(color.color)}
                    >
                        <ColorDot color={color.color} active={activeColor === color.color} />
                    </SwatchButton>
                ))}
            </div>
        </div>
    );
}

export function ColorForm({
    textColor,
    highlightColor,
    onTextColor,
    onHighlightColor,
    onClearText,
    onClearHighlight,
}: ColorFormProps) {
    return (
        <div className="flex flex-col gap-2 p-2">
            <ColorRow
                label="Text"
                activeColor={textColor}
                colors={TEXT_COLORS}
                clearLabel="Remove text color"
                onPick={onTextColor}
                onClear={onClearText}
            />
            <ColorRow
                label="Highlight"
                activeColor={highlightColor}
                colors={HIGHLIGHT_COLORS}
                clearLabel="Remove highlight"
                onPick={onHighlightColor}
                onClear={onClearHighlight}
            />
        </div>
    );
}
