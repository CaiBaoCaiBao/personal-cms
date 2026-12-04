import { Extensions } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from '@tiptap/extensions';
import Typography from '@tiptap/extension-typography';
import FindAndReplace from '@tiptap/extension-find-and-replace';

interface Props {
    placeholder?: string;
}

export const editorExtensions = (props: Props): Extensions => {
    const {
        placeholder = "",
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
        // 排版
        Typography,
        // 查找和替换
        FindAndReplace.configure({
            injectCSS: true,
        }),
        // 浮动菜单
    ]
}