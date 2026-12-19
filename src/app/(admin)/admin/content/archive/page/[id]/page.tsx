import type { Metadata } from "next";

interface Props {
    params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
    title: "Archived Page",
};

export default async function Page({ params }: Props) {
    const { id } = await params;

    return (
        <div className="flex min-h-0 flex-1 flex-col p-6">
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
                Archived Page
            </h1>
            <p className="mt-2 font-mono text-sm text-muted-foreground">
                {id}
            </p>
        </div>
    );
}
