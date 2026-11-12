import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  supportedLocales,
  defaultLocale,
  isSupportedLocale,
  detectLocaleFromAcceptLanguage,
  detectLocaleFromCountry,
} from "./lib/i18n/config";

export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // 1. Strict skip for internal, api, admin, client portal, and static files
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/cliente") ||
    pathname.startsWith("/certificates") ||
    pathname.startsWith("/brand") ||
    pathname.startsWith("/media") ||
    pathname.startsWith("/projects") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // 2. Check if the pathname starts with an explicit supported locale
  const segments = pathname.split("/").filter(Boolean);
  const firstSegment = segments[0]?.toLowerCase();

  if (firstSegment && isSupportedLocale(firstSegment)) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-openpage-locale", firstSegment);
    const response = NextResponse.next({ request: { headers: requestHeaders } });
    response.headers.set("x-locale", firstSegment);
    // Prefetched RSC responses must never replace the user's chosen language.
    if (
      !request.headers.has("rsc") &&
      request.headers.get("next-router-prefetch") !== "1" &&
      request.headers.get("purpose") !== "prefetch"
    ) {
      response.cookies.set("NEXT_LOCALE", firstSegment, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "lax",
        secure: request.nextUrl.protocol === "https:",
      });
    }
    return response;
  }

  // 3. No explicit locale in URL: resolve according to precedence hierarchy
  // Tier 1: Check persistent cookie preference
  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value?.toLowerCase();
  let resolvedLocale: string | null = null;

  if (cookieLocale && isSupportedLocale(cookieLocale)) {
    resolvedLocale = cookieLocale;
  }

  // Tier 2: Check browser Accept-Language
  if (!resolvedLocale) {
    const acceptLanguage = request.headers.get("accept-language");
    resolvedLocale = detectLocaleFromAcceptLanguage(acceptLanguage);
  }

  // Tier 3: Secondary hint from Vercel edge country
  if (!resolvedLocale) {
    const country = request.headers.get("x-vercel-ip-country");
    resolvedLocale = detectLocaleFromCountry(country);
  }

  // Tier 4: Fallback to pt-br
  if (!resolvedLocale || !isSupportedLocale(resolvedLocale)) {
    resolvedLocale = defaultLocale;
  }

  // Redirect to localized URL
  const targetPath = `/${resolvedLocale}${pathname === "/" ? "" : pathname}`;
  const redirectUrl = new URL(`${targetPath}${search}`, request.url);

  const response = NextResponse.redirect(redirectUrl, 307);
  response.headers.set("x-locale", resolvedLocale);
  return response;
}

export const config = {
  matcher: [
    "/((?!api|admin|cliente|_next/static|_next/image|certificates|brand|media|projects|favicon\\.ico|icon\\.svg|robots\\.txt|sitemap\\.xml).*)",
  ],
};
