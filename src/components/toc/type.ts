export type TocItem = {
    id: string;              // 与目标上 data-toc-id / id 一致
    textContent: string;
    level: number;           // 缩进用；静态区域可固定 1
    itemIndex: number;
    isActive: boolean;
    isScrolledOver: boolean;
    // 可选：区分来源，便于样式/折叠策略
    source?: "editor" | "page";
  };