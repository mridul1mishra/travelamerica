import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { isPageLoad, loggedPath, memberTag, recordEvent, recordVisit, rememberEmailClick, visitContext, visitLogEnabled } from "@/app/lib/visit-log";
import { EMAIL_CLICK_PARAM, EMAIL_VISIT_COOKIE, EMAIL_VISIT_SECONDS, emailClickClaims } from "@/app/lib/email-click";

export { isPageLoad, loggedPath };

// Logs every full page load (see app/lib/visit-log.ts; client-side moves come from PageViewTracker). Runs before Vercel's cache, so
// cached pages are still counted. Logging happens after the response is sent and
// never blocks or breaks the page.

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const h = request.headers;
  // A click on a link in one of our emails (?ta=<signed tag>, see app/lib/email-click.ts): record it,
  // tag the rest of the visit with that member, and continue on the clean URL. The clean page load
  // that follows is logged below as usual, now with the member ID.
  const tag = request.nextUrl.searchParams.get(EMAIL_CLICK_PARAM);
  if (request.method === "GET" && tag !== null && isPageLoad(h, request.nextUrl.searchParams)) {
    const clean = request.nextUrl.clone();
    clean.searchParams.delete(EMAIL_CLICK_PARAM);
    const response = NextResponse.redirect(clean, 302);
    const click = emailClickClaims(tag);
    if (click) {
      response.cookies.set(EMAIL_VISIT_COOKIE, click.memberId, {
        path: "/", maxAge: EMAIL_VISIT_SECONDS, httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:",
      });
      if (visitLogEnabled()) {
        event.waitUntil(
          recordEvent(h, click.memberId, "email_click", { email: click.emailId, page: loggedPath(clean.pathname) })
            .catch(error => console.warn("Email click log failed", error instanceof Error ? error.message : error)),
        );
        // Per member too: the welcome series picks each email's version from these clicks.
        event.waitUntil(
          rememberEmailClick(h, click.memberId, click.emailId, loggedPath(clean.pathname))
            .catch(error => console.warn("Email click memory failed", error instanceof Error ? error.message : error)),
        );
      }
    }
    return response;
  }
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
