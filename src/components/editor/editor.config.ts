import { HIGHLIGHT_COLORS } from "./constant";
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
    Highlighter,
    ImagePlus,
    Underline,
    Superscript,
    Subscript,
    Link,
} from "lucide-react";

export type BubbleMenuScope = "paragraph-bubble" | "heading-bubble";
export type FloatingMenuScope = "global-floating" | "paragraph-floating" | "heading-floating";

type MenuItemScope = "fixed" | BubbleMenuScope | FloatingMenuScope;

type MenuBtnOptions = {
    id: string;
    label: string;
    icon: LucideIcon;
    scope: MenuItemScope[];
    items?: MenuItem[];
}

export type MenuItem = {
    id: string;
    label: string;
    icon?: LucideIcon;
    color?: string;
}

type EditorConfig = {
    id: string;
    group: string;
    children: MenuBtnOptions[];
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
            }
        ]
    },
    {
        id: "inline",
        group: "inline",
        children: [
            {
                id: "bold",
                label: "Bold",
                icon: Bold,
                scope: ["fixed", "paragraph-floating", "paragraph-bubble", "heading-bubble"],
            },
            {
                id: "italic",
                label: "Italic",
                icon: Italic,
                scope: ["fixed", "paragraph-floating", "paragraph-bubble", "heading-bubble"],
            },
            {
                id: "underline",
                label: "Underline",
                icon: Underline,
                scope: ["fixed", "paragraph-floating", "paragraph-bubble", "heading-bubble"],
            },
            {
                id: "superscript",
                label: "Superscript",
                icon: Superscript,
                scope: ["fixed", "paragraph-floating", "paragraph-bubble", "heading-bubble"],
            },
            {
                id: "subscript",
                label: "Subscript",
                icon: Subscript,
                scope: ["fixed", "paragraph-floating", "paragraph-bubble", "heading-bubble"],
            },
            {
                id: "code",
                label: "Code",
                icon: Code,
                scope: ["fixed", "paragraph-floating", "paragraph-bubble", "heading-bubble"],
            },
            {
                id: "link",
                label: "Link",
                icon: Link,
                scope: ["fixed", "paragraph-bubble", "heading-bubble"],
            },
            {
                id: "highlight",
                label: "Highlight",
                icon: Highlighter,
                scope: ["fixed", "paragraph-floating", "paragraph-bubble", "heading-bubble"],
                items: HIGHLIGHT_COLORS.map(({ id, label, color }) => ({
                    id,
                    label,
                    color,
                })),
            },
        ]
    },
    {
        id: "block",
        group: "block",
        children: [
            {
                id: "quote",
                label: "Quote",
                icon: Quote,
                scope: ["fixed", "paragraph-floating", "paragraph-bubble", "heading-bubble"],
            },
            {
                id: "heading",
                label: "Heading",
                icon: Heading,
                scope: ["fixed", "paragraph-floating", "heading-floating", "paragraph-bubble", "heading-bubble"],
                items: [
                    {
                        id: "heading-1",
                        label: "Heading 1",
                        icon: Heading1,
                    },
                    {
                        id: "heading-2",
                        label: "Heading 2",
                        icon: Heading2,
                    },
                    {
                        id: "heading-3",
                        label: "Heading 3",
                        icon: Heading3,
                    }
                ]
            }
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
    //             scope: ["fixed", "floating", "bubble"],
    //         }
    //     ]
    // }
]