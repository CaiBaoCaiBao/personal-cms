import { Extensions } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from '@tiptap/extensions';
import Typography from '@tiptap/extension-typography';
import { getHierarchicalIndexes, TableOfContents } from '@tiptap/extension-table-of-contents';
import Highlight from '@tiptap/extension-highlight';
import { Code } from '@tiptap/extension-code';
import Superscript from '@tiptap/extension-superscript';
import Subscript from '@tiptap/extension-subscript';
import LinkExtension from "./link";
import TextColor from "./text-color";
import { Color, TextStyle } from '@tiptap/extension-text-style';
import TextAlign from '@tiptap/extension-text-align';
import { ListKit } from '@tiptap/extension-list';
import TaskCheckCascade from "./task-check-cascade";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import FindAndReplace from '@tiptap/extension-find-and-replace';
import CodeTab from "../node/code-tab";
import CodeTabs from "../node/code-tabs";
import { editorLowlight } from "../lowlight";
import { TocItem } from "../type";

const InlineCode = Code.extend({
    excludes: "bold italic strike underline link code superscript subscript",
});

const SuperscriptMark = Superscript.extend({
    excludes: "subscript",
    addKeyboardShortcuts() {
        return {
            "Mod-.": () => this.editor.chain().focus().unsetSubscript().toggleSuperscript().run(),
        };
    },
});

const SubscriptMark = Subscript.extend({
    excludes: "superscript",
    addKeyboardShortcuts() {
        return {
            "Mod-,": () => this.editor.chain().focus().unsetSuperscript().toggleSubscript().run(),
        };
    },
});

interface Props {
    placeholder?: string;
    setToc?: (toc: TocItem[]) => void;
}

export const editorExtensions = (props: Props): Extensions => {
    const {
        placeholder = "",
        setToc,
    } = props;

    return [
        StarterKit.configure({
            heading: {
                levels: [1, 2, 3],
            },
            code: false,
            codeBlock: false,
            link: false,
            bulletList: false,
            orderedList: false,
            listItem: false,
            listKeymap: false,
            paragraph: {
                HTMLAttributes: {
                    class: "px-2 py-1 rounded-md",
                }
            },
        }),
        InlineCode,
        // 占位符
        Placeholder.configure({
            placeholder: ({ node }) => {
                if (node.type.name === "heading") {
                    return "Please enter title"
                }
                if (node.type.name === "codeTab") {
                    return ""
                }
                return "Please enter content..."
            },
            showOnlyWhenEditable: true,
            dataAttribute: "placeholder",
        }),
        // 高亮
        Highlight.configure({
            multicolor: true,
        }),
        // 排版
        Typography,
        // 查找和替换
        FindAndReplace.configure({
            injectCSS: true,
            searchDebounceMs: 0,
        }),
        // 目录
        TableOfContents.configure({
            getIndex: getHierarchicalIndexes,
            onUpdate(content) {
                setToc?.(
                    content.map((item: TocItem) => ({
                        id: item.id,
                        textContent: item.textContent,
                        level: item.level,
                        itemIndex: item.itemIndex,
                        isActive: item.isActive,
                        isScrolledOver: item.isScrolledOver,
                        pos: item.pos,
                    }))
                );
            }
        }),
        // 上下标
        SuperscriptMark,
        SubscriptMark,
        // 链接
        LinkExtension.configure({
            openOnClick: false,
            autolink: false,
            protocols: ['http', 'https', 'mailto', 'tel'],
            defaultProtocol: 'https',
        }),
        // 文本样式
        TextStyle,
        Color,
        TextColor,
        // 文本对齐
        TextAlign.configure({
            types: ['heading', 'paragraph'],
            defaultAlignment: "left"
        }),
        ListKit.configure({
            taskItem: {
                nested: true,
            },
        }),
        TaskCheckCascade,
        CodeTab,
        CodeTabs,
        CodeBlockLowlight.configure({
            lowlight: editorLowlight,
            defaultLanguage: "plaintext",
            enableTabIndentation: true,
            tabSize: 2,
        }),
    ]
}