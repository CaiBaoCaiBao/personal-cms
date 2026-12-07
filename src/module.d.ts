export { };

declare module "@tiptap/core" {
    interface Storage {
        link: {
            open: boolean;
            from: number;
            to: number;
        };
        textColor: {
            open: boolean;
            from: number;
            to: number;
        };
    }
    interface Commands<ReturnType> {
        linkPanel: {
            openLinkPanel: () => ReturnType;
            closeLinkPanel: () => ReturnType;
        };
        textColor: {
            openColorPanel: () => ReturnType;
            closeColorPanel: () => ReturnType;
        };
    }
}
