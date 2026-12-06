import type { Editor } from "@tiptap/react";
import { HIGHLIGHT_COLORS } from "../constant";

export type MenuCommand = {
    run: (editor: Editor) => void;
    isActive?: (editor: Editor) => boolean;
    isDisabled?: (editor: Editor) => boolean;
}

export const menuCommands: Record<string, MenuCommand> = {
    undo: {
        run: (e) => e.chain().focus().undo().run(),
        isDisabled: (e) => !e.can().undo(),
    },
    redo: {
        run: (e) => e.chain().focus().redo().run(),
        isDisabled: (e) => !e.can().redo(),
    },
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
    ...Object.fromEntries(
        HIGHLIGHT_COLORS.map(({ id, color }) => [
            id,
            {
                run: (e: Editor) => e.chain().focus().toggleHighlight({ color }).run(),
                isActive: (e: Editor) => e.isActive("highlight", { color }),
                isDisabled: (e: Editor) => !e.can().toggleHighlight(),
            } satisfies MenuCommand,
        ]),
    ),
    link: {
        run: (e) => {
            if (e.storage.link.open) e.commands.closeLinkPanel();
            else e.commands.openLinkPanel();
        },
        isActive: (e) => e.isActive("link") || e.storage.link.open,
        isDisabled: (e) => !e.can().toggleLink(),
    },
    code: {
        run: (e) => e.chain().focus().toggleCode().run(),
        isActive: (e) => e.isActive("code"),
        isDisabled: (e) => !e.can().toggleCode(),
    },
    underline: {
        run: (e) => e.chain().focus().toggleUnderline().run(),
        isActive: (e) => e.isActive("underline"),
        isDisabled: (e) => !e.can().toggleUnderline(),
    },
    superscript: {
        run: (e) => e.chain().focus().unsetSubscript().toggleSuperscript().run(),
        isActive: (e) => e.isActive("superscript"),
        isDisabled: (e) => !e.isActive("subscript") && !e.can().toggleSuperscript(),
    },
    subscript: {
        run: (e) => e.chain().focus().unsetSuperscript().toggleSubscript().run(),
        isActive: (e) => e.isActive("subscript"),
        isDisabled: (e) => !e.isActive("superscript") && !e.can().toggleSubscript(),
    },
    quote: {
        run: (e) => e.chain().focus().toggleBlockquote().run(),
        isActive: (e) => e.isActive("blockquote"),
        isDisabled: (e) => !e.can().toggleBlockquote(),
    },
    "heading-1": {
        run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(),
        isActive: (e) => e.isActive("heading", { level: 1 }),
    },
    "heading-2": {
        run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
        isActive: (e) => e.isActive("heading", { level: 2 }),
    },
    "heading-3": {
        run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(),
        isActive: (e) => e.isActive("heading", { level: 3 }),
    },
    // image: {
    //     run: (e) => e.chain().focus().insertImageUpload().run(),
    //     isActive: (e) => e.isActive("imageUpload"),
    //     isDisabled: (e) => !e.can().insertImageUpload(),
    // },
}