import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Archive",
};

export default function Page() {
    return (
        <div className="flex min-h-0 flex-1 flex-col p-6">
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
                Archive
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
                所有已归档内容的集合。
            </p>
        </div>
    );
}
