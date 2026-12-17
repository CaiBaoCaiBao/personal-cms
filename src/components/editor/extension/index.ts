import { Extensions } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from '@tiptap/extensions';
import {
    getHierarchicalIndexes,
    TableOfContents,
    TableOfContentData,
} from '@tiptap/extension-table-of-contents';

interface ExtensionsProps {
    hPlaceholder?: string;
    pPlaceholder?: string;
    setTocItems?: (items: TableOfContentData) => void;
}

export const extensions = (props: ExtensionsProps = {}): Extensions => {
    const {
        hPlaceholder = 'Heading',
        pPlaceholder = 'Paragraph',
        setTocItems
    } = props;
    return [
        StarterKit.configure({
            heading: {
                levels: [1, 2, 3],
                HTMLAttributes: {
                    class: `px-2`
                }
            },
            paragraph: {
                HTMLAttributes: {
                    class: `px-2`
                }
            },
            // code:false,
        }),
        Placeholder.configure({
            placeholder: ({ node }) => {
                if (node.type.name === 'heading') {
                    return hPlaceholder
                }
                return pPlaceholder
            },
            emptyNodeClass: ({ node }) => {
                if (node.type.name === 'heading') {
                    return 'is-empty-heading'
                }
                return 'is-empty-paragraph'
            },
            dataAttribute: "placeholder",
            showOnlyCurrent: true,
        }),
        // 目录
        TableOfContents.configure({
            getIndex: getHierarchicalIndexes,
            anchorTypes: ["heading"],
            scrollParent: (() => {
                let cached: HTMLElement | Window | null = null;
                return () => {
                    if (
                        cached instanceof HTMLElement &&
                        document.contains(cached)
                    ) {
                        return cached;
                    }
                    cached =
                        document.querySelector<HTMLElement>(
                            "[data-editor-scroll]",
                        ) ?? window;
                    return cached;
                };
            })(),
            onUpdate(content) {
                setTocItems?.(content)
            },
        }),
    ]
}