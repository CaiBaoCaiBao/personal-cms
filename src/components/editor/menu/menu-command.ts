import { NodeSelection } from "@tiptap/pm/state";
import type { MenuCommand } from "../type";

export const menuCommand: Record<string, MenuCommand> = {
    paragraph: {
        run: (e) => e.chain().focus().setParagraph().run(),
        isActive: (e) => e.isActive("paragraph"),
        isDisabled: (e) => !e.can().setParagraph(),
    },
    heading1: {
        run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(),
        isActive: (e) => e.isActive("heading", { level: 1 }),
        isDisabled: (e) => !e.can().toggleHeading({ level: 1 }),
    },
    heading2: {
        run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
        isActive: (e) => e.isActive("heading", { level: 2 }),
        isDisabled: (e) => !e.can().toggleHeading({ level: 2 }),
    },
    heading3: {
        run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(),
        isActive: (e) => e.isActive("heading", { level: 3 }),
        isDisabled: (e) => !e.can().toggleHeading({ level: 3 }),
    },
    bulletList: {
        run: (e) => e.chain().focus().toggleBulletList().run(),
        isActive: (e) => e.isActive("bulletList"),
        isDisabled: (e) => !e.can().toggleBulletList(),
    },
    orderedList: {
        run: (e) => e.chain().focus().toggleOrderedList().run(),
        isActive: (e) => e.isActive("orderedList"),
        isDisabled: (e) => !e.can().toggleOrderedList(),
    },
    blockquote: {
        run: (e) => e.chain().focus().toggleBlockquote().run(),
        isActive: (e) => e.isActive("blockquote"),
        isDisabled: (e) => !e.can().toggleBlockquote(),
    },
    codeBlock: {
        run: (e) => e.chain().focus().toggleCodeBlock().run(),
        isActive: (e) => e.isActive("codeBlock"),
        isDisabled: (e) => !e.can().toggleCodeBlock(),
    },
    // horizontalRule: {
    //     run: (e) => e.chain().focus().setHorizontalRule().run(),
    //     isActive: () => false,
    //     isDisabled: (e) => !e.can().setHorizontalRule(),
    // },
    bold: {
        run: (e) => e.chain().focus().toggleBold().run(),
        isActive: (e) => e.isActive("bold"),
        isDisabled: (e) => !e.can().toggleBold(),
    },
    italic: {
        run: (e) => e.chain().focus().toggleItalic().run(),
        isActive: (e) => e.isActive("italic"),
        isDisabled: (e) => !e.can().toggleItalic(),
    },
    underline: {
        run: (e) => e.chain().focus().toggleUnderline().run(),
        isActive: (e) => e.isActive("underline"),
        isDisabled: (e) => !e.can().toggleUnderline(),
    },
    strikethrough: {
        run: (e) => e.chain().focus().toggleStrike().run(),
        isActive: (e) => e.isActive("strike"),
        isDisabled: (e) => !e.can().toggleStrike(),
    },
    code: {
        run: (e) => e.chain().focus().toggleCode().run(),
        isActive: (e) => e.isActive("code"),
        isDisabled: (e) => !e.can().toggleCode(),
    }
};
