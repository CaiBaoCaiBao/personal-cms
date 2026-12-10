"use client";

import { createContext, useContext } from "react";

export type TocContextValue = {
    isMobile: boolean;
    /** 定位到锚点；移动端会先关 Sheet 再滚动 */
    navigateTo: (id: string) => void;
};

const TocContext = createContext<TocContextValue | null>(null);

export function TocProvider({
    value,
    children,
}: {
    value: TocContextValue;
    children: React.ReactNode;
}) {
    return <TocContext.Provider value={value}>{children}</TocContext.Provider>;
}

export function useTocContext() {
    return useContext(TocContext);
}
