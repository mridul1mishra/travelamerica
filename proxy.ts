import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { isPageLoad, loggedPath, memberTag, recordVisit, visitContext, visitLogEnabled } from "@/app/lib/visit-log";

export { isPageLoad, loggedPath };

// Logs every full page load (see app/lib/visit-log.ts; client-side moves come from PageViewTracker). Runs before Vercel's cache, so
// cached pages are still counted. Logging happens after the response is sent and
// never blocks or breaks the page.

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const h = request.headers;
  if (request.method === "GET" && isPageLoad(h, request.nextUrl.searchParams) && visitLogEnabled()) {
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
