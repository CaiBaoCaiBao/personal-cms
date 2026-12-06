export { };

declare module "@tiptap/core" {
    interface Storage {
        link: {
            open: boolean;
        }
    }
    interface Commands<ReturnType> {
        linkPanel: {
            openLinkPanel: () => ReturnType;
            closeLinkPanel: () => ReturnType;
        };
    }
}
