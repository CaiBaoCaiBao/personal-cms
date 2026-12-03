import { Extensions } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

interface Props {
    
}

export const editorExtensions = (props: Props): Extensions => {
    const { } = props;
    return [
        StarterKit.configure({
            heading: {
                levels: [1, 2, 3],
            },
        }),
    ]
}