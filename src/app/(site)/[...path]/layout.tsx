export default function Layout({ children }: LayoutProps<"/[...path]">) {
    return (
        <>
            {children}
        </>
    )
}