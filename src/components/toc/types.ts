import type { TocItem } from "@/components/editor/type";

export type TocRootProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    className?: string;
    children?: React.ReactNode;
    /** 移动端 Sheet 无障碍标题 */
    label?: string;
};

export type TocHeaderProps = React.ComponentProps<"div">;

export type TocFooterProps = React.ComponentProps<"div">;

export type TocContentProps = {
    title: string;
    /** 与目标元素 `data-toc-id` 对应；传入后标题可点击定位 */
    titleId?: string;
    toc: TocItem[];
    onItemClick?: (item: TocItem) => void;
    onTitleClick?: () => void;
    className?: string;
};

export type TocTitleProps = {
    title: string;
    titleId?: string;
    onNavigate?: () => void;
    className?: string;
};
