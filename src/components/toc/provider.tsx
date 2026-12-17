"use client";
import {
    TocContextValue,
    TocContext,
} from "./context";

interface Props {
    value: TocContextValue;
    children: React.ReactNode;
}

export default function Provider({ value, children }: Props) {
    return (
        <TocContext.Provider value={value}>
            {children}
        </TocContext.Provider>
    );
}