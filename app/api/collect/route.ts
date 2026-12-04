import { cleanData, cleanPath, loggedPath, memberTag, recordEvent, recordVisit, visitContext, visitLogEnabled } from "@/app/lib/visit-log";

// Page views and funnel events reported by the browser (see app/lib/track.ts):
//   { type: "view", path, referrer }  a client-side move to a new page (full page loads are logged by proxy.ts)
//   { type: "event", event, data }    a sign-up funnel step or an outbound click
// Both go to the same Upstash visit log as everything else, so `npm run import` picks them up.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Events the browser may report. Server-side steps (signup_submitted, email_verified...) are recorded by their routes. */
const CLIENT_EVENTS = ["prompt_shown", "prompt_clicked", "signup_started", "outbound_click"] as const;

const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request): Promise<Response> {
  // Same-site requests only; anything else is ignored quietly.
  if (request.headers.get("origin") !== new URL(request.url).origin || !visitLogEnabled()) return done();
  // Sent as text/plain (navigator.sendBeacon), so parse the text ourselves.
  let body: Record<string, unknown> | null = null;
  try { body = JSON.parse((await request.text()).slice(0, 4000)); } catch { return done(); }
  if (!body || typeof body !== "object") return done();
  const member = memberTag(request.headers.get("cookie"));
  try {
    if (body.type === "view") {
      const path = cleanPath(body.path);
      if (!path) return done();
      const c = visitContext(request.headers);
      // The page they moved from (same site); the browser's Referer is the page itself.
      const referrer = typeof body.referrer === "string" ? body.referrer.slice(0, 300) : c.referrer;
      await recordVisit(c.ip, loggedPath(path), c.userAgent, c.location, referrer, member);
    } else if (body.type === "event" && (CLIENT_EVENTS as readonly string[]).includes(String(body.event))) {
      await recordEvent(request.headers, member, String(body.event), cleanData(body.data));
    }
  } catch (error) {
    console.warn("Collect failed", error instanceof Error ? error.message : error);
  }
  return done();
}
