import { match } from "@formatjs/intl-localematcher";
import { NextResponse, type NextRequest } from "next/server";
import { LOCALS, LANG_CONSTANT, PREFIXED_LOCALS } from "@/constant/lang.constant";
import { isLocaleLike, isPrefixedLocale } from "@/lib/utils";
import Negotiator from "negotiator";

function getLocale(request: NextRequest) {
    const headers = { "accept-language": request.headers.get("accept-language") || "" };
    const languages = new Negotiator({ headers }).languages();
    return match(languages, LOCALS, LANG_CONSTANT.DEFAULT);
}

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const segments = pathname.split("/").filter(Boolean);
    const first = segments[0];

    if (first === LANG_CONSTANT.DEFAULT) {
        const rest = segments.slice(1).join("/");
        request.nextUrl.pathname = rest ? `/${rest}` : "/";
        return NextResponse.redirect(request.nextUrl);
    }

    const pathnameHasLocale = PREFIXED_LOCALS.some(
        (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`,
    );
    if (pathnameHasLocale) return;

    if (first && isLocaleLike(first) && !isPrefixedLocale(first)) {
        return;
    }

    const locale = getLocale(request);
    if (locale === LANG_CONSTANT.DEFAULT) return;

    request.nextUrl.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(request.nextUrl);
}

export const config = {
    matcher: [
        "/((?!_next|admin|.*\\..*).*)",
    ],
};
