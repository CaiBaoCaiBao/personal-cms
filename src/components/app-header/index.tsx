"use client";

import { cn } from "@/lib/utils";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useId,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";
import { createPortal } from "react-dom";

/** 顶部附近始终显示；超过后按滚动方向切换显隐 */
const TOP_REVEAL = 8;
/** 忽略过小抖动，避免呼吸顶闪烁 */
const DIRECTION_DELTA = 4;

interface HeaderEntry {
    id: string;
    order: number;
}

interface HeaderActions {
    register: (id: string, order: number) => void;
    unregister: (id: string) => void;
    setSlot: (node: HTMLElement | null) => void;
    /** true = 下滑隐藏；false = 上滑/顶部显示 */
    setHidden: (hidden: boolean) => void;
}

interface HeaderState {
    host: HTMLElement | null;
    slot: HTMLElement | null;
    activeId: string | null;
    hidden: boolean;
}

const HeaderActionsContext = createContext<HeaderActions | null>(null);
const HeaderStateContext = createContext<HeaderState>({
    host: null,
    slot: null,
    activeId: null,
    hidden: false,
});

let headerOrder = 0;

function takeHeaderOrder() {
    headerOrder += 1;
    return headerOrder;
}

export interface HeaderHiddenResolution {
    hidden: boolean;
    /** 是否把 lastScrollY 推进到当前值（未达阈值时不推进，便于累计） */
    commit: boolean;
}

/** 根据滚动位置与位移，计算顶栏是否应隐藏（下滑藏、上滑显） */
export function resolveHeaderHidden(
    scrollY: number,
    lastScrollY: number,
    currentlyHidden: boolean,
): HeaderHiddenResolution {
    if (scrollY <= TOP_REVEAL) {
        return { hidden: false, commit: true };
    }
    const delta = scrollY - lastScrollY;
    if (delta > DIRECTION_DELTA) {
        return { hidden: true, commit: true };
    }
    if (delta < -DIRECTION_DELTA) {
        return { hidden: false, commit: true };
    }
    return { hidden: currentlyHidden, commit: false };
}

interface AppHeaderFrameProps {
    className?: string;
    children?: ReactNode;
}

/** 布局级头部框架。顶栏由后代 `AppHeader` 挂入；滚动面驱动下滑隐藏 / 上滑出现 */
export function AppHeaderFrame({ className, children }: AppHeaderFrameProps) {
    const [host, setHost] = useState<HTMLElement | null>(null);
    const [slot, setSlotState] = useState<HTMLElement | null>(null);
    const [entries, setEntries] = useState<HeaderEntry[]>([]);
    const [hidden, setHidden] = useState(false);

    const register = useCallback((id: string, order: number) => {
        setEntries((current) => {
            const next = current.filter((item) => item.id !== id);
            next.push({ id, order });
            next.sort((a, b) => a.order - b.order);
            return next;
        });
    }, []);

    const unregister = useCallback((id: string) => {
        setEntries((current) => current.filter((item) => item.id !== id));
    }, []);

    const setSlot = useCallback((node: HTMLElement | null) => {
        setSlotState(node);
    }, []);

    const actions = useMemo(
        () => ({ register, unregister, setSlot, setHidden }),
        [register, unregister, setSlot],
    );

    const activeId = entries.length > 0 ? entries[entries.length - 1].id : null;
    const state = useMemo<HeaderState>(
        () => ({ host, slot, activeId, hidden }),
        [host, slot, activeId, hidden],
    );

    return (
        <HeaderActionsContext.Provider value={actions}>
            <HeaderStateContext.Provider value={state}>
                <div
                    className={cn(
                        "relative flex min-h-0 flex-1 flex-col overflow-hidden",
                        className,
                    )}
                >
                    <div
                        ref={setHost}
                        className="pointer-events-none absolute inset-x-0 top-0 z-20"
                    />
                    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden pt-12">
                        {children}
                    </div>
                </div>
            </HeaderStateContext.Provider>
        </HeaderActionsContext.Provider>
    );
}

/** 供页面滚动面上报顶栏显隐 */
export function useHeaderHiddenReporter() {
    return useContext(HeaderActionsContext)?.setHidden ?? null;
}

interface AppHeaderProps {
    className?: string;
    /** 顶栏模板，渲染在插槽左侧 */
    children?: ReactNode;
}

/** 顶栏。放在布局或页面里都会挂到 `AppHeaderFrame`；同时存在时，页面级覆盖布局级 */
export function AppHeader({ className, children }: AppHeaderProps) {
    const actions = useContext(HeaderActionsContext);
    const state = useContext(HeaderStateContext);
    const reactId = useId();
    const orderRef = useRef<number | null>(null);
    const [localSlot, setLocalSlot] = useState<HTMLElement | null>(null);
    const [localHidden, setLocalHidden] = useState(false);
    const lastScrollY = useRef(0);

    if (orderRef.current === null) {
        orderRef.current = takeHeaderOrder();
    }

    useLayoutEffect(() => {
        if (!actions) return;
        actions.register(reactId, orderRef.current!);
        return () => actions.unregister(reactId);
    }, [actions, reactId]);

    useEffect(() => {
        if (actions) return;
        const onScroll = () => {
            const y = window.scrollY;
            setLocalHidden((prev) => {
                const { hidden, commit } = resolveHeaderHidden(
                    y,
                    lastScrollY.current,
                    prev,
                );
                if (commit) lastScrollY.current = y;
                return hidden;
            });
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, [actions]);

    const setSlot = actions?.setSlot ?? setLocalSlot;
    const hidden = actions ? state.hidden : localHidden;

    const header = (
        <header
            data-hidden={hidden ? "" : undefined}
            className={cn(
                "pointer-events-auto flex h-12 items-center gap-2 border-b border-border/60 bg-background/80 px-4 shadow-sm backdrop-blur-md",
                "transition-transform duration-200 ease-out will-change-transform",
                hidden ? "-translate-y-full" : "translate-y-0",
                className,
            )}
        >
            {children}
            <div ref={setSlot} className="flex min-w-0 flex-1 items-center" />
        </header>
    );

    if (!actions) {
        return (
            <HeaderStateContext.Provider
                value={{
                    host: null,
                    slot: localSlot,
                    activeId: reactId,
                    hidden: localHidden,
                }}
            >
                {header}
            </HeaderStateContext.Provider>
        );
    }

    if (!state.host || state.activeId !== reactId) return null;

    return createPortal(header, state.host);
}

interface AppHeaderSlotProps {
    className?: string;
    children?: ReactNode;
}

/** 把子节点传送到当前生效的 `AppHeader` 插槽 */
export function AppHeaderSlot({ className, children }: AppHeaderSlotProps) {
    const { slot } = useContext(HeaderStateContext);

    if (!slot) return null;

    return createPortal(
        <div className={cn("flex min-w-0 flex-1 items-center gap-2", className)}>
            {children}
        </div>,
        slot,
    );
}

export { TOP_REVEAL, DIRECTION_DELTA };
