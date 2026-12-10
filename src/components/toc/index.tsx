"use client";

import { TocRoot } from "./toc-root";
import { TocHeader } from "./toc-header";
import { TocContent } from "./toc-content";
import { TocFooter } from "./toc-footer";

export type {
    TocRootProps,
    TocHeaderProps,
    TocContentProps,
    TocFooterProps,
} from "./types";

export const ToC = {
    Root: TocRoot,
    Header: TocHeader,
    Content: TocContent,
    Footer: TocFooter,
};
