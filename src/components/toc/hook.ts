import { startTransition, useCallback, useRef, useState } from "react";
import type { TableOfContentData } from "@tiptap/extension-table-of-contents";
import { TocItem } from "./type";

function mapEditorToc(content: TableOfContentData): TocItem[] {
    return content.map(
        ({ id, textContent, level, itemIndex, isActive, isScrolledOver }) => ({
            id,
            textContent,
            level,
            itemIndex,
            isActive,
            isScrolledOver,
            source: "editor" as const,
        }),
    );
}

/** 结构或高亮未变则跳过 setState，避免每个 scroll 像素都重渲 */
function tocSignature(items: TocItem[]): string {
    return items
        .map(
            (item) =>
                `${item.id}:${item.level}:${item.textContent}:${item.isActive ? 1 : 0}:${item.isScrolledOver ? 1 : 0}`,
        )
        .join("|");
}

type UseTocUpdateProps = {
    setEditorToc: (items: TocItem[]) => void;
}

export function useTocUpdate({ setEditorToc }: UseTocUpdateProps) {
    const signatureRef = useRef("");
    const handleTocUpdate = useCallback((content: TableOfContentData) => {
        const next = mapEditorToc(content);
        const signature = tocSignature(next);
        if (signature === signatureRef.current) return;
        signatureRef.current = signature;
        startTransition(() => {
            setEditorToc(next);
        });
    }, []);

    return handleTocUpdate;
}

