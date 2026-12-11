"use client";

import {
    StateContext,
    ActionsContext,
    LongFormContextState,
    LongFormContextActions
} from "@/components/page/admin/long-form/context";
import {
    useState,
    useCallback,
    useMemo,
} from "react";

export default function Provider({ children }: { children: React.ReactNode }) {
    const [batch, setBatch] = useState(false);
    const [selectedItems, setSelectedItems] = useState<string[]>([]);
    const toggleBatch = useCallback(() => {
        setBatch((batch) => !batch);
    }, []);

    const selectItem = useCallback((id: string) => {
        setSelectedItems((selectedItems) => [...selectedItems, id]);
    }, []);
    const unselectItem = useCallback((id: string) => {
        setSelectedItems((selectedItems) => selectedItems.filter((item) => item !== id));
    }, []);
    const clearSelectedItems = useCallback(() => {
        setSelectedItems([]);
    }, []);
    const actions = useMemo<LongFormContextActions>(() => ({
        toggleBatch,
        selectItem,
        unselectItem,
        clearSelectedItems,
    }), [toggleBatch, selectItem, unselectItem, clearSelectedItems]);
    
    const state = useMemo<LongFormContextState>(() => ({ batch, selectedItems }), [batch, selectedItems]);

    return (
        <ActionsContext.Provider value={actions}>
            <StateContext.Provider value={state}>
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                    {children}
                </div>
            </StateContext.Provider>
        </ActionsContext.Provider>
    )
}