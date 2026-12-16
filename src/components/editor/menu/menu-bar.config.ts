import {
    Bold,
    Code2,
    Heading,
    Heading1,
    Heading2,
    Heading3,
    List,
    ListOrdered,
    Minus,
    Pilcrow,
    Quote,
    CodeSquare,
} from "lucide-react";
import type { MenuBtnConfig } from "../type";

type MenuBarConfig = {
    id: string;
    group: string;
    children: MenuBtnConfig[];
};

const headingItems = [
    { id: "paragraph", label: "Paragraph", icon: Pilcrow },
    { id: "heading1", label: "Heading 1", icon: Heading1 },
    { id: "heading2", label: "Heading 2", icon: Heading2 },
    { id: "heading3", label: "Heading 3", icon: Heading3 },
] as const;

export const menuBarConfig: MenuBarConfig[] = [
    {
        id: "block",
        group: "block",
        children: [
            {
                id: "heading",
                label: "Heading",
                icon: Heading,
                scope: ["p-floating", "h-floating", "p-fixed", "h-fixed"],
                slot: "block",
                items: [...headingItems],
            },
            {
                id: "bulletList",
                label: "Bullet list",
                icon: List,
                scope: ["p-floating", "h-floating", "p-fixed", "h-fixed"],
                slot: "block",
            },
            {
                id: "orderedList",
                label: "Ordered list",
                icon: ListOrdered,
                scope: ["p-floating", "h-floating", "p-fixed", "h-fixed"],
                slot: "block",
            },
            {
                id: "blockquote",
                label: "Quote",
                icon: Quote,
                scope: ["p-floating", "h-floating", "p-fixed", "h-fixed"],
                slot: "block",
            },
            {
                id: "codeBlock",
                label: "Code block",
                icon: CodeSquare,
                scope: ["p-floating", "h-floating", "p-fixed", "h-fixed"],
                slot: "block",
            },
            // {
            //     id: "horizontalRule",
            //     label: "Divider",
            //     icon: Minus,
            //     scope: ["p-floating", "p-fixed"],
            //     slot: "block",
            // },
        ],
    },
    {
        id: "inline",
        group: "inline",
        children: [
            {
                id: "bold",
                label: "Bold",
                icon: Bold,
                scope: ["p-bubble", "h-bubble", "p-fixed", "h-fixed"],
                slot: "inline",
            },
        ],
    },
];
