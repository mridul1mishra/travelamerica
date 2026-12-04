// Browser side of the site's own analytics: sends page views (client-side moves) and funnel events
// to /api/collect, which adds them to the Upstash visit log. Never throws and never delays the page.
export type TrackEvent = "prompt_shown" | "prompt_clicked" | "signup_started" | "outbound_click";

function send(body: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  try {
    // text/plain keeps sendBeacon a simple request; the route parses the JSON itself.
    const payload = JSON.stringify(body);
    if (navigator.sendBeacon?.("/api/collect", new Blob([payload], { type: "text/plain" }))) return;
    void fetch("/api/collect", { method: "POST", body: payload, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {});
  } catch { /* analytics must never break the page */ }
}

/** A client-side move to `path` (the first page load is logged by the server). */
export function trackPageView(path: string, referrer: string): void {
  send({ type: "view", path, referrer });
}

/** A sign-up funnel step or an outbound click. Keep `data` to a few short fields; never personal details. */
export function trackEvent(event: TrackEvent, data: Record<string, string | number> = {}): void {
  send({ type: "event", event, data });
}
