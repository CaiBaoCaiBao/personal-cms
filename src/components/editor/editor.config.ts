import {
    type LucideIcon,
    Undo,
    Redo,
    Bold,
    Heading,
    Heading1,
    Heading2,
    Heading3,
    Code,
    Quote,
    Italic,
    Baseline,
    Underline,
    Superscript,
    Subscript,
    Link,
    Strikethrough,
    Type,
    TextAlignStart,
    TextAlignCenter,
    TextAlignEnd,
    TextAlignJustify,
    Minus,
    SquareCode,
    List,
    ListOrdered,
    ListTodo,
    Search,
} from "lucide-react";

export type MenuScope = "fixed" | "global-floating" | "paragraph-floating" | "heading-floating";

/** 选区工具栏上的位置。同一组里的项挨在一起，组与组之间有分隔线。 */
export type BubbleSlot = "block" | "inline" | "swatch" | "align" | "more";

export type MenuItem = {
    id: string;
    label: string;
    /** 选区工具栏按钮上的短文案，例如 H1 */
    short?: string;
    icon?: LucideIcon;
    color?: string;
}

export type MenuButtonConfig = {
    id: string;
    label: string;
    icon: LucideIcon;
    scope: MenuScope[];
    bubble?: BubbleSlot;
    items?: MenuItem[];
}

type EditorConfig = {
    id: string;
    group: string;
    children: MenuButtonConfig[];
}

export const editorMenuConfig: EditorConfig[] = [
    {
        id: "history",
        group: "history",
        children: [
            {
                id: "undo",
                label: "Undo",
                icon: Undo,
                scope: ["fixed"],
            },
            {
                id: "redo",
                label: "Redo",
                icon: Redo,
                scope: ["fixed"],
            },
            {
                id: "find",
                label: "Find",
                icon: Search,
                scope: ["fixed"],
            },
        ]
    },
    {
        id: "block",
        group: "block",
        children: [
            {
                id: "heading",
                label: "Heading",
                icon: Heading,
                scope: ["fixed", "paragraph-floating", "heading-floating"],
                bubble: "block",
                items: [
                    {
                        id: "paragraph",
                        label: "Text",
                        short: "Text",
                        icon: Type,
                    },
                    {
                        id: "heading-1",
                        label: "Heading 1",
                        short: "H1",
                        icon: Heading1,
                    },
                    {
                        id: "heading-2",
                        label: "Heading 2",
                        short: "H2",
                        icon: Heading2,
                    },
                    {
                        id: "heading-3",
                        label: "Heading 3",
                        short: "H3",
                        icon: Heading3,
                    }
                ]
            },
            {
                id: "horizontal-rule",
                label: "Horizontal rule",
                icon: Minus,
                scope: ["fixed", "paragraph-floating"],
                bubble: "block",
            },
            {
                id: "block-code",
                label: "Block code",
                icon: SquareCode,
                scope: ["fixed", "paragraph-floating"],
            }
        ]
    },
    {
        id: "align",
        group: "align",
        children: [
            {
                id: "align",
                label: "Align",
                icon: TextAlignStart,
                scope: ["fixed", "paragraph-floating", "heading-floating"],
                bubble: "align",
                items: [
                    {
                        id: "align-left",
                        label: "Align left",
                        icon: TextAlignStart,
                    },
                    {
                        id: "align-center",
                        label: "Align center",
                        icon: TextAlignCenter,
                    },
                    {
                        id: "align-right",
                        label: "Align right",
                        icon: TextAlignEnd,
                    },
                    {
                        id: "align-justify",
                        label: "Align justify",
                        icon: TextAlignJustify,
                    },
                ],
            },
        ]
    },
    {
        id: "marks",
        group: "marks",
        children: [
            {
                id: "bold",
                label: "Bold",
                icon: Bold,
                scope: ["fixed", "paragraph-floating"],
                bubble: "inline",
            },
            {
                id: "italic",
                label: "Italic",
                icon: Italic,
                scope: ["fixed", "paragraph-floating"],
                bubble: "inline",
            },
            {
                id: "underline",
                label: "Underline",
                icon: Underline,
                scope: ["fixed", "paragraph-floating"],
                bubble: "inline",
            },
            {
                id: "strikethrough",
                label: "Strikethrough",
                icon: Strikethrough,
                scope: ["fixed", "paragraph-floating"],
                bubble: "inline",
            },
            {
                id: "code",
                label: "Code",
                icon: Code,
                scope: ["fixed", "paragraph-floating"],
                bubble: "inline",
            },
        ]
    },
    {
        id: "annotate",
        group: "annotate",
        children: [
            {
                id: "color",
                label: "Color",
                icon: Baseline,
                scope: ["fixed", "paragraph-floating"],
                bubble: "swatch",
            },
            {
                id: "link",
                label: "Link",
                icon: Link,
                scope: ["fixed"],
                bubble: "inline",
            },
        ]
    },
    {
        id: "list",
        group: "list",
        children: [
            {
                id: "bullet-list",
                label: "Bullet list",
                icon: List,
                scope: ["fixed", "paragraph-floating", "heading-floating"],
                bubble: "inline",
            },
            {
                id: "ordered-list",
                label: "Numbered list",
                icon: ListOrdered,
                scope: ["fixed", "paragraph-floating", "heading-floating"],
                bubble: "inline",
            },
            {
                id: "task-list",
                label: "Task list",
                icon: ListTodo,
                scope: ["fixed", "paragraph-floating", "heading-floating"],
                bubble: "inline",
            },
        ]
    },
    {
        id: "more",
        group: "more",
        children: [
            {
                id: "superscript",
                label: "Superscript",
                icon: Superscript,
                scope: ["fixed", "paragraph-floating"],
                bubble: "more",
            },
            {
                id: "subscript",
                label: "Subscript",
                icon: Subscript,
                scope: ["fixed", "paragraph-floating"],
                bubble: "more",
            },
            {
                id: "quote",
                label: "Quote",
                icon: Quote,
                scope: ["fixed", "paragraph-floating"],
                bubble: "more",
            },
        ]
    },
    // {
    //     id: "media",
    //     group: "media",
    //     children: [
    //         {
    //             id: "image",
    //             label: "Add Image",
    //             icon: ImagePlus,
    //             scope: ["fixed"],
    //             bubble: "inline",
    //         }
    //     ]
    // }
]
