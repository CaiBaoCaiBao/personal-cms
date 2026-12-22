import { LANG_CONSTANT, PREFIXED_LOCALS } from "@/constant/lang.constant";
import type { Lang } from "@/type/globals.type";

const LOCALE_PATTERN = /^[a-z]{2}(?:-[a-z]{2})?$/i;

export function isLocaleLike(value: string) {
    return LOCALE_PATTERN.test(value);
}

export function isPrefixedLocale(
    value: string,
): value is Exclude<Lang, typeof LANG_CONSTANT.DEFAULT> {
    return (PREFIXED_LOCALS as readonly string[]).includes(value);
}

export type SiteRoute =
    | { status: "ok"; lang: Lang; slug: string[] }
    | { status: "redirect"; href: string }
    | { status: "not-found" };

export function resolveSiteRoute(segments: string[] = []): SiteRoute {
    const [first, ...rest] = segments;

    if (!first) {
        return { status: "ok", lang: LANG_CONSTANT.DEFAULT, slug: [] };
    }

    if (first === LANG_CONSTANT.DEFAULT) {
        return {
            status: "redirect",
            href: rest.length ? `/${rest.join("/")}` : "/",
        };
    }

    if (isPrefixedLocale(first)) {
        return { status: "ok", lang: first, slug: rest };
    }

    if (isLocaleLike(first)) {
        return { status: "not-found" };
    }

    return {
        status: "ok",
        lang: LANG_CONSTANT.DEFAULT,
        slug: segments,
    };
}
