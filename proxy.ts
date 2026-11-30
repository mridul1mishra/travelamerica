import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { memberTag, recordVisit, visitContext, visitLogEnabled } from "@/app/lib/visit-log";

// Logs every page view (see app/lib/visit-log.ts). Runs before Vercel's cache, so
// cached pages are still counted. Logging happens after the response is sent and
// never blocks or breaks the page.
// Personal email links carry a signed token in the path (e.g. /email/guide/[token], see
// app/lib/email-link-token.ts); log the route, not the token, so the visit log never holds a
// working personal link.
export function loggedPath(pathname: string): string {
  if (!pathname.startsWith("/email/")) return pathname;
  // Tokens always contain dots; route words under /email/ (guide, answer, city...) never do.
  return pathname.split("/").map(part => part.includes(".") ? "[token]" : part).join("/");
}

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const h = request.headers;
  const prefetch = h.has("next-router-prefetch") || /prefetch/i.test(h.get("purpose") ?? "") || /prefetch/i.test(h.get("sec-purpose") ?? "");
  if (!prefetch && request.method === "GET" && visitLogEnabled()) {
    // IP, browser, Vercel's approximate location and the referrer; plus the member ID for
    // signed-in members (analytics cookie set by MemberProvider).
    const c = visitContext(h);
    event.waitUntil(
      recordVisit(c.ip, loggedPath(request.nextUrl.pathname), c.userAgent, c.location, c.referrer, memberTag(h.get("cookie")))
        .catch(error => console.warn("Visit log failed", error instanceof Error ? error.message : error)),
    );
  }
  return NextResponse.next();
}

export const config = {
  // Every page except API routes, Next.js internals, the admin area, .well-known and files
  // (anything with a dot: images, robots.txt, sitemap.xml, favicon.ico, ...).
  // .well-known/ is for browsers and services (e.g. Chrome's prefetch check), not page views.
  matcher: ["/((?!api/|_next/|admin(?:/|$)|\\.well-known/|.*\\.[^/]*$).*)"],
};
