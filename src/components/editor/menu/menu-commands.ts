import type { Editor } from "@tiptap/react";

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
    strikethrough: {
        run: (e) => e.chain().focus().toggleStrike().run(),
        isActive: (e) => e.isActive("strike"),
        isDisabled: (e) => !e.can().toggleStrike(),
    },
    italic: {
        run: (e) => e.chain().focus().toggleItalic().run(),
        isActive: (e) => e.isActive("italic"),
        isDisabled: (e) => !e.can().toggleItalic(),
    },
    color: {
        run: (e) => {
            if (e.storage.textColor?.open) {
                e.commands.closeColorPanel();
                return;
            }
            if (e.storage.link.open) e.commands.closeLinkPanel();
            e.commands.openColorPanel();
        },
        isActive: (e) =>
            Boolean(e.storage.textColor?.open)
            || Boolean(e.getAttributes("textStyle").color)
            || e.isActive("highlight"),
        isDisabled: (e) => !e.can().setColor("#000000") && !e.can().toggleHighlight(),
    },
    link: {
        run: (e) => {
            if (e.storage.link.open) {
                e.commands.closeLinkPanel();
                return;
            }
            if (e.storage.textColor?.open) e.commands.closeColorPanel();
            e.commands.openLinkPanel();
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
    "align-left": {
        run: (e) => e.chain().focus().setTextAlign("left").run(),
        isActive: (e) => e.isActive({ textAlign: "left" }),
        isDisabled: (e) => !e.can().setTextAlign("left"),
    },
    "align-center": {
        run: (e) => e.chain().focus().setTextAlign("center").run(),
        isActive: (e) => e.isActive({ textAlign: "center" }),
        isDisabled: (e) => !e.can().setTextAlign("center"),
    },
    "align-right": {
        run: (e) => e.chain().focus().setTextAlign("right").run(),
        isActive: (e) => e.isActive({ textAlign: "right" }),
        isDisabled: (e) => !e.can().setTextAlign("right"),
    },
    "align-justify": {
        run: (e) => e.chain().focus().setTextAlign("justify").run(),
        isActive: (e) => e.isActive({ textAlign: "justify" }),
        isDisabled: (e) => !e.can().setTextAlign("justify"),
    },
    paragraph: {
        run: (e) => e.chain().focus().setParagraph().run(),
        isActive: (e) => e.isActive("paragraph"),
    },
    "heading-1": {
        run: (e) => e.chain().focus().setHeading({ level: 1 }).run(),
        isActive: (e) => e.isActive("heading", { level: 1 }),
    },
    "heading-2": {
        run: (e) => e.chain().focus().setHeading({ level: 2 }).run(),
        isActive: (e) => e.isActive("heading", { level: 2 }),
    },
    "heading-3": {
        run: (e) => e.chain().focus().setHeading({ level: 3 }).run(),
        isActive: (e) => e.isActive("heading", { level: 3 }),
    },
    "horizontal-rule": {
        run: (e) => e.chain().focus().setHorizontalRule().run(),
        isActive: (e) => e.isActive("horizontalRule"),
        isDisabled: (e) => !e.can().setHorizontalRule(),
    },
    "block-code": {
        run: (e) => e.chain().focus().insertCodeTabs().run(),
        isActive: (e) => e.isActive("codeTabs"),
        isDisabled: (e) => !e.can().insertCodeTabs(),
    },
    "bullet-list": {
        run: (e) => e.chain().focus().toggleBulletList().run(),
        isActive: (e) => e.isActive("bulletList"),
        isDisabled: (e) => !e.can().toggleBulletList(),
    },
    "ordered-list": {
        run: (e) => e.chain().focus().toggleOrderedList().run(),
        isActive: (e) => e.isActive("orderedList"),
        isDisabled: (e) => !e.can().toggleOrderedList(),
    },
    "task-list": {
        run: (e) => e.chain().focus().toggleTaskList().run(),
        isActive: (e) => e.isActive("taskList"),
        isDisabled: (e) => !e.can().toggleTaskList(),
    },
    // image: {
    //     run: (e) => e.chain().focus().insertImageUpload().run(),
    //     isActive: (e) => e.isActive("imageUpload"),
    //     isDisabled: (e) => !e.can().insertImageUpload(),
    // },
}