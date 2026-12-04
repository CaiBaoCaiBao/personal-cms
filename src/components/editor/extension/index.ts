import { Extensions } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from '@tiptap/extensions';
import Typography from '@tiptap/extension-typography';
import FindAndReplace from '@tiptap/extension-find-and-replace';
import { getHierarchicalIndexes, TableOfContents } from '@tiptap/extension-table-of-contents';
import Highlight from '@tiptap/extension-highlight';

import { TocItem } from "../type";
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
        }),
        // 占位符
        Placeholder.configure({
            placeholder: ({ node }) => {
                if (node.type.name === "heading") {
                    return "Please enter title"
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
        })
    ]
}