import { createContext, useContext } from "react";

export type TocContextValue = {
    isMobile: boolean;
    /** 定位到锚点；移动端会先关 Sheet 再滚动 */
    navigateTo: (id: string) => void;
};

export const TocContext = createContext<TocContextValue | null>(null);

export function useTocContext() {
    const context = useContext(TocContext);
    if (!context) {
        throw new Error("tocContext must be used within a TocProvider");
    }
    return context;
}