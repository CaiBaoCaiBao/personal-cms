import { Extensions } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder, Gapcursor } from '@tiptap/extensions';

interface ExtensionsProps {
    hPlaceholder?: string;
    pPlaceholder?: string;
}

export const extensions = (props: ExtensionsProps = {}): Extensions => {
    const { hPlaceholder = 'Heading', pPlaceholder = 'Paragraph' } = props;
    return [
        StarterKit.configure({
            heading: {
                levels: [1, 2, 3],
                HTMLAttributes: {
                    class: `p-2`
                }
            },
            paragraph: {
                HTMLAttributes: {
                    class: `p-2`
                }
            },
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
        Gapcursor
    ]
}