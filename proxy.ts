import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { memberTag, recordVisit, visitContext, visitLogEnabled } from "@/app/lib/visit-log";

// Logs every page view (see app/lib/visit-log.ts). Runs before Vercel's cache, so
// cached pages are still counted. Logging happens after the response is sent and
// never blocks or breaks the page.
export function proxy(request: NextRequest, event: NextFetchEvent) {
  const h = request.headers;
  const prefetch = h.has("next-router-prefetch") || /prefetch/i.test(h.get("purpose") ?? "") || /prefetch/i.test(h.get("sec-purpose") ?? "");
  if (!prefetch && request.method === "GET" && visitLogEnabled()) {
    // IP, browser, Vercel's approximate location and the referrer; plus the member ID for
    // signed-in members (analytics cookie set by MemberProvider).
    const c = visitContext(h);
    event.waitUntil(
      recordVisit(c.ip, request.nextUrl.pathname, c.userAgent, c.location, c.referrer, memberTag(h.get("cookie")))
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
