import { clientEnvConfig } from "@/config/client-env.config";
import { resolveSiteRoute } from "@/lib/utils";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

export async function generateMetadata(
    { params }: PageProps<"/[...path]">,
): Promise<Metadata> {
    const { path } = await params;
    const route = resolveSiteRoute(path);

    if (route.status !== "ok") {
        return {
            title: clientEnvConfig.app.name,
        };
    }

    const page = route.slug.length ? route.slug.join("/") : "home";
    return {
        title: `${clientEnvConfig.app.name} | ${page}`,
        description: `${route.lang} ${page}`,
    };
}

export default function Page({ params, searchParams }: PageProps<"/[...path]">) {
    return (
        <div>
            <AsyncPage params={params} searchParams={searchParams} />
        </div>
    );
}

async function AsyncPage({ params }: PageProps<"/[...path]">) {
    const { path } = await params;
    const route = resolveSiteRoute(path);

    if (route.status === "redirect") {
        redirect(route.href);
    }

    if (route.status === "not-found") {
        notFound();
    }

    return <>
        {route.lang}
        {route.slug.join("/")}
    </>;
}
