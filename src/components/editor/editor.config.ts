import {
    type LucideIcon,
    Undo,
    Redo,
    Bold,
    Heading,
    Heading1,
    ImagePlus,
} from "lucide-react";

type MenuItemScope = "fixed" | "bubble" | "floating";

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
    icon: LucideIcon;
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
                scope: ["fixed", "floating", "bubble"],
            }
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
                scope: ["fixed", "floating", "bubble"],
                items: [
                    {
                        id: "heading-1",
                        label: "Heading 1",
                        icon: Heading1,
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