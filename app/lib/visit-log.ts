// Site visit log, stored in Upstash Redis (not Neon, so visits never wake the database).
// Each page view is appended to one list per day (New York time):
//   log:<YYYY-MM-DD>  ->  JSON entries { t: ISO time, ip, l: location, p: path, ua: user agent, r: referring URL }
// That costs 1 Upstash command per visit (plus 1 per day to set the 30-day expiry),
// which keeps the free plan's 500K commands/month good for roughly 15K visits a day.
// Each day's list is kept for VISIT_LOG_RETENTION_DAYS (default 30), then deleted automatically.
// Lists from the earlier hotel-only version (visits:<day> hashes) are still read until they expire.

/** Days of visit data to keep, from VISIT_LOG_RETENTION_DAYS (1-90, default 30). */
export function visitRetentionDays(): number {
  const days = Number.parseInt(process.env.VISIT_LOG_RETENTION_DAYS ?? "", 10);
  return Number.isFinite(days) ? Math.min(Math.max(days, 1), 90) : 30;
}

// The expiry starts at the day's first visit (just after midnight), so one extra day
// keeps the last N complete days available. A change applies to days logged after it.
const retentionSeconds = () => (visitRetentionDays() + 1) * 24 * 60 * 60;

function redisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

export function visitLogEnabled() { return redisConfig() !== null; }

async function pipeline(commands: (string | number)[][]): Promise<{ result?: unknown; error?: string }[]> {
  const config = redisConfig();
  if (!config) throw new Error("Visit log storage is not configured");
  const response = await fetch(`${config.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Visit log storage error ${response.status}`);
  return response.json();
}

export function visitDay(date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(date);
}

const logKey = (day: string) => `log:${day}`;

// Each member's email clicks (email ID, page, time), kept 400 days for the welcome series, which sends the
// "a" version of an email to members who clicked the one before (app/lib/nurture/welcome-series.ts).
const clicksKey = (memberId: string) => `eclicks:${memberId}`;
const CLICKS_SECONDS = 400 * 24 * 60 * 60;

/** Remembers a member's click on an email link. Bots and suspicious visitors (mail scanners) are skipped. */
export async function rememberEmailClick(headers: Headers, memberId: string, emailId: string, page: string): Promise<void> {
  if (!visitLogEnabled()) return;
  if (classifyVisitor(visitContext(headers).userAgent).kind !== "human") return;
  const key = clicksKey(memberId);
  const entry = JSON.stringify({ e: emailId.slice(0, 40), p: page.slice(0, 200), t: new Date().toISOString() });
  await pipeline([["RPUSH", key, entry], ["LTRIM", key, -200, -1], ["EXPIRE", key, CLICKS_SECONDS]]);
}

/** The remembered email clicks of these members (empty for members with none). */
export async function emailClicksFor(memberIds: string[]): Promise<Map<string, { email: string; page: string; at: Date }[]>> {
  const out = new Map<string, { email: string; page: string; at: Date }[]>();
  if (!visitLogEnabled()) return out;
  for (let i = 0; i < memberIds.length; i += 100) {
    const chunk = memberIds.slice(i, i + 100);
    const results = await pipeline(chunk.map((id) => ["LRANGE", clicksKey(id), 0, -1]));
    chunk.forEach((id, k) => {
      const list = Array.isArray(results[k]?.result) ? results[k].result as string[] : [];
      const clicks = list.flatMap((raw) => {
        try { const v = JSON.parse(raw); return [{ email: String(v.e), page: String(v.p), at: new Date(v.t) }]; } catch { return []; }
      });
      if (clicks.length) out.set(id, clicks);
    });
  }
  return out;
}

/** Visitor details from request headers: IP, browser, Vercel's approximate location, referrer. */
export function visitContext(headers: Headers) {
  const decode = (value: string | null) => { try { return value ? decodeURIComponent(value) : ""; } catch { return value ?? ""; } };
  const city = decode(headers.get("x-vercel-ip-city"));
  const country = headers.get("x-vercel-ip-country") ?? "";
  return {
    ip: headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown",
    userAgent: headers.get("user-agent") ?? "",
    location: [city, country].filter(Boolean).join(", ") || "unknown",
    referrer: headers.get("referer") ?? "",
  };
}

/**
 * Member ID for the visit log: the analytics cookie set for signed-in members (see MemberProvider),
 * else the one set for 2 hours after they click a link in one of our emails (see app/lib/email-click.ts), or "".
 */
export function memberTag(cookieHeader: string | null): string {
  const read = (name: string) => cookieHeader?.match(new RegExp(`(?:^|;\\s*)${name}=([A-Za-z0-9_-]{6,64})(?:;|$)`))?.[1];
  return read("ta_mid") ?? read("ta_eml") ?? "";
}

// Personal email links carry a signed token in the path (e.g. /email/guide/[token], see
// app/lib/email-link-token.ts); log the route, not the token, so the visit log never holds a
// working personal link.
export function loggedPath(pathname: string): string {
  if (!pathname.startsWith("/email/")) return pathname;
  // Tokens always contain dots; route words under /email/ (guide, answer, city...) never do.
  return pathname.split("/").map(part => part.includes(".") ? "[token]" : part).join("/");
}

/**
 * True only for a full page load (typed address, link from another site, reload).
 * Requests made by the Next.js router inside an open page (RSC requests: prefetches of links
 * on screen, and client-side navigations) are skipped here: prefetches used to slip through and
 * showed up as page views nobody made (Home, About, hotel list...). Real client-side moves are
 * reported by the browser instead, once the page has actually changed (PageViewTracker ->
 * /api/collect). Browser speculative prefetches are skipped too.
 */
export function isPageLoad(headers: Headers, searchParams: URLSearchParams): boolean {
  if (headers.has("rsc") || headers.has("next-router-prefetch") || headers.has("next-router-state-tree")
    || headers.has("next-router-segment-prefetch") || searchParams.has("_rsc")) return false;
  // Browsers mark a real page open as Sec-Fetch-Mode: navigate / Sec-Fetch-Dest: document. Anything
  // else (fetch(), background loads of links on screen) is not a page view: Safari on iPhone sent
  // bursts of these from the open page, logging pages the visitor never opened. Crawlers and old
  // browsers send neither header and are still counted.
  const mode = headers.get("sec-fetch-mode"), dest = headers.get("sec-fetch-dest");
  if ((mode && mode !== "navigate") || (dest && dest !== "document")) return false;
  return !/prefetch|prerender/i.test(`${headers.get("purpose") ?? ""} ${headers.get("sec-purpose") ?? ""}`);
}

// Checks for page views and events the browser reports to /api/collect (see app/lib/track.ts).

/** Up to 8 short fields: lowercase keys, strings of at most 200 characters or finite numbers. */
export function cleanData(value: unknown): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  if (!value || typeof value !== "object" || Array.isArray(value)) return out;
  for (const [key, v] of Object.entries(value as Record<string, unknown>).slice(0, 8)) {
    if (!/^[a-z][a-z_]{0,29}$/.test(key)) continue;
    if (typeof v === "string") out[key] = v.replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 200);
    else if (typeof v === "number" && Number.isFinite(v)) out[key] = v;
  }
  return out;
}

/** A site page path worth logging: starts with "/", no query, not an API, internal or admin path. */
export function cleanPath(value: unknown): string | null {
  if (typeof value !== "string" || !/^\/[^\s?#]{0,199}$/.test(value)) return null;
  if (/^\/(api|_next|admin)(\/|$)/.test(value) || value.startsWith("/.well-known/")) return null;
  return value;
}

/** Seconds in which the same visitor loading the same page again counts once. */
export const REPEAT_WINDOW_SECONDS = 10;

/** Short, stable hash (FNV-1a) so the repeat key doesn't carry the whole user agent. */
function shortHash(value: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) { h ^= value.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}

/** Key marking "this visitor just loaded this page" (same IP, browser and path). */
export function repeatKey(ip: string, userAgent: string, path: string): string {
  return `seen:${ip}:${shortHash(userAgent)}:${path.slice(0, 200)}`;
}

// One Upstash command per visit: skip the entry if the same visitor logged the same page in the last
// few seconds (one tap was sometimes logged 4-5 times), else append it and set the day's expiry once.
const RECORD_SCRIPT = `if not redis.call('SET', KEYS[2], '1', 'NX', 'EX', ARGV[2]) then return 0 end
local n = redis.call('RPUSH', KEYS[1], ARGV[1])
if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[3]) end
return n`;

export async function recordVisit(ip: string, path: string, userAgent: string, location: string, referrer = "", member = ""): Promise<void> {
  const key = logKey(visitDay());
  const entry = JSON.stringify({ t: new Date().toISOString(), ip, l: location.slice(0, 100), p: path.slice(0, 200), ua: userAgent.slice(0, 300), r: referrer.slice(0, 300), ...(member ? { m: member } : {}) });
  const [result] = await pipeline([["EVAL", RECORD_SCRIPT, 2, key, repeatKey(ip, userAgent, path), entry, REPEAT_WINDOW_SECONDS, retentionSeconds()]]);
  if (!result?.error) return;
  // If scripting is ever unavailable, log the visit without the repeat check rather than lose it.
  const [push] = await pipeline([["RPUSH", key, entry]]);
  // RPUSH returns the new list length; 1 means this is the day's first visit, so set the expiry once.
  if (push?.result === 1) await pipeline([["EXPIRE", key, retentionSeconds()]]);
}

/**
 * A member action (e.g. a guide request or a hotel price check), stored in the same daily log as
 * page views but marked with "e", so the local analytics import can build member profiles.
 * Page-view counts ignore these entries.
 */
export async function recordEvent(headers: Headers, member: string, event: string, data: Record<string, string | number | null>): Promise<void> {
  if (!visitLogEnabled()) return;
  const c = visitContext(headers);
  let page = "";
  try { const r = new URL(c.referrer); page = r.pathname; } catch { /* no page */ }
  const key = logKey(visitDay());
  const entry = JSON.stringify({ t: new Date().toISOString(), ip: c.ip, l: c.location.slice(0, 100), p: page.slice(0, 200),
    ua: c.userAgent.slice(0, 300), m: member, e: event, d: data });
  const [push] = await pipeline([["RPUSH", key, entry]]);
  if (push?.result === 1) await pipeline([["EXPIRE", key, retentionSeconds()]]);
}

export type VisitorKind = "human" | "bot" | "suspicious";

// Named crawlers, matched against the user agent. Label shown in the admin page.
const KNOWN_BOTS: [RegExp, string][] = [
  [/Googlebot|Google-InspectionTool|GoogleOther/i, "Googlebot"],
  [/Mediapartners-Google|AdsBot-Google/i, "Google AdSense"],
  [/bingbot|BingPreview/i, "Bing"],
  [/meta-webindexer|meta-externalagent|facebookexternalhit|facebookcatalog/i, "Meta (Facebook)"],
  [/Amazonbot/i, "Amazonbot"],
  [/Applebot/i, "Applebot"],
  [/YandexBot|YandexImages/i, "Yandex"],
  [/Baiduspider/i, "Baidu"],
  [/DuckDuckBot/i, "DuckDuckGo"],
  [/PerplexityBot|Perplexity-User/i, "Perplexity"],
  [/GPTBot|ChatGPT-User|OAI-SearchBot/i, "OpenAI"],
  [/ClaudeBot|Claude-User|Claude-SearchBot/i, "Anthropic"],
  [/Bytespider/i, "ByteDance"],
  [/LinkupBot|Linkup-User/i, "Linkup"],
  [/CCBot/i, "Common Crawl"],
  [/AhrefsBot|SemrushBot|DotBot|MJ12bot|DataForSeoBot|BLEXBot|serpstatbot/i, "SEO tool"],
  [/PetalBot/i, "Petal (Huawei)"],
  [/HeadlessChrome|PhantomJS|Puppeteer|Playwright|Selenium/i, "Headless browser"],
  [/python|curl|wget|Go-http-client|okhttp|axios|node-fetch|Java\/|libwww|Scrapy/i, "Script"],
  [/bot|crawler|spider|scraper|slurp/i, "Other bot"],
];

// Chrome releases a new major version about every 4 weeks; real users update
// automatically. A desktop Chrome far below this is usually a scraper. Raise it
// over time (Chrome 140 shipped in late 2025).
const OLDEST_PLAUSIBLE_CHROME = 130;

export function classifyVisitor(userAgent: string): { kind: VisitorKind; label: string } {
  if (!userAgent) return { kind: "suspicious", label: "No user agent" };
  for (const [pattern, label] of KNOWN_BOTS) if (pattern.test(userAgent)) return { kind: "bot", label };
  if (/aweme|Bytedance|ByteLocale/i.test(userAgent)) return { kind: "suspicious", label: "ByteDance app / crawler" };
  const chrome = userAgent.match(/Chrome\/(\d+)\./);
  if (chrome && !/Mobile|Android/i.test(userAgent) && Number(chrome[1]) < OLDEST_PLAUSIBLE_CHROME) {
    return { kind: "suspicious", label: `Outdated Chrome ${chrome[1]}` };
  }
  return { kind: "human", label: "Browser" };
}

export function newYorkTime(iso: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso
    : date.toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "medium", timeStyle: "medium" });
}

export type VisitEntry = {
  time: string; ip: string; location: string; path: string; userAgent: string; kind: VisitorKind; label: string;
  /** Referring URL; "" when none was sent, undefined for visits logged before referrers were recorded. */
  referrer?: string;
  /** Visits this entry stands for: 1, or an IP's total from the older hotel-only summary format. */
  weight: number;
};

export type VisitRow = {
  ip: string; count: number; userAgent: string; lastPath: string; lastSeen: string; location: string;
  pages: number; kind: VisitorKind; label: string;
  /** Every page this IP visited, most visited first. */
  pageCounts: { path: string; count: number }[];
};

function toMap(result: unknown): Record<string, string> {
  const list = Array.isArray(result) ? result as string[] : [];
  const map: Record<string, string> = {};
  for (let i = 0; i + 1 < list.length; i += 2) map[list[i]] = list[i + 1];
  return map;
}

/** Every visit for a day, oldest first. Older hotel-only data (one summary per IP) is included as single entries. */
export async function readVisitEntries(day: string): Promise<VisitEntry[]> {
  const legacy = `visits:${day}`;
  const [log, count, agent, path, seen, location] = await pipeline([
    ["LRANGE", logKey(day), 0, -1],
    ["HGETALL", legacy], ["HGETALL", `${legacy}:agent`], ["HGETALL", `${legacy}:path`], ["HGETALL", `${legacy}:seen`], ["HGETALL", `${legacy}:location`],
  ]);
  const entries: VisitEntry[] = [];
  for (const raw of Array.isArray(log.result) ? log.result as string[] : []) {
    try {
      const e = JSON.parse(raw) as { t: string; ip: string; l: string; p: string; ua: string; r?: string; e?: string };
      if (e.e) continue; // member actions (guide requests, price checks) are not page views
      entries.push({ time: e.t, ip: e.ip, location: e.l, path: e.p, userAgent: e.ua, referrer: e.r, weight: 1, ...classifyVisitor(e.ua) });
    } catch { /* skip a damaged entry */ }
  }
  const counts = toMap(count.result), agents = toMap(agent.result), paths = toMap(path.result), times = toMap(seen.result), places = toMap(location.result);
  for (const [ip, value] of Object.entries(counts)) {
    entries.push({ time: times[ip] ?? "", ip, location: places[ip] ?? "", path: paths[ip] ?? "", userAgent: agents[ip] ?? "",
      weight: Number(value) || 1, ...classifyVisitor(agents[ip] ?? "") });
  }
  entries.sort((a, b) => a.time.localeCompare(b.time));
  return markTooFast(entries);
}

// Speed rule: more page views than a person could make in a minute means automation,
// whatever browser the visitor claims to be. Named bots keep their own label.
export const MAX_PAGES_PER_MINUTE = 20;

export function markTooFast(entries: VisitEntry[]): VisitEntry[] {
  const byVisitor = new Map<string, VisitEntry[]>();
  for (const e of entries) {
    if (e.weight !== 1 || !e.time || e.kind === "bot") continue; // older summaries have no per-visit times
    const key = `${e.ip}\u0000${e.userAgent}`;
    (byVisitor.get(key) ?? byVisitor.set(key, []).get(key)!).push(e);
  }
  for (const list of byVisitor.values()) {
    if (list.length <= MAX_PAGES_PER_MINUTE) continue;
    const times = list.map(e => Date.parse(e.time)).sort((a, b) => a - b);
    let busiest = 0;
    for (let start = 0, end = 0; end < times.length; end++) {
      while (times[end] - times[start] > 60_000) start++;
      busiest = Math.max(busiest, end - start + 1);
    }
    if (busiest > MAX_PAGES_PER_MINUTE) {
      for (const e of list) { e.kind = "suspicious"; e.label = `Too fast for a person (${busiest} pages/min)`; }
    }
  }
  return entries;
}

/** One row per IP: visit count, distinct pages, and its latest visit. */
export function summarizeByIp(entries: VisitEntry[]): VisitRow[] {
  const rows = new Map<string, VisitRow & { paths: Map<string, number> }>();
  for (const e of entries) {
    const row = rows.get(e.ip) ?? { ip: e.ip, userAgent: e.userAgent, location: e.location, kind: e.kind, label: e.label,
      count: 0, pages: 0, lastPath: e.path, lastSeen: e.time, pageCounts: [], paths: new Map<string, number>() };
    row.count += e.weight;
    row.paths.set(e.path, (row.paths.get(e.path) ?? 0) + e.weight);
    if (e.time >= row.lastSeen) Object.assign(row, { lastSeen: e.time, lastPath: e.path, userAgent: e.userAgent, location: e.location, kind: e.kind, label: e.label });
    rows.set(e.ip, row);
  }
  return [...rows.values()].map(({ paths, ...row }) => ({
    ...row, pages: paths.size,
    pageCounts: [...paths].map(([path, count]) => ({ path, count })).sort((a, b) => b.count - a.count),
  })).sort((a, b) => b.count - a.count);
}

/** Visits per page, split into humans and everyone else. */
export function summarizeByPage(entries: VisitEntry[]): { path: string; human: number; other: number }[] {
  const pages = new Map<string, { path: string; human: number; other: number }>();
  for (const e of entries) {
    const page = pages.get(e.path) ?? { path: e.path, human: 0, other: 0 };
    if (e.kind === "human") page.human += e.weight; else page.other += e.weight;
    pages.set(e.path, page);
  }
  return [...pages.values()].sort((a, b) => b.human - a.human || b.other - a.other);
}

// Our own domains: a referrer from these is a move within the site, not a traffic source.
// Vercel deployment addresses (travelamerica-xxxx-....vercel.app) count as our own too.
const SITE_DOMAINS = ["travelsamericas.com", "travelamerica.work"];
const isOwnHost = (host: string) =>
  SITE_DOMAINS.some(d => host === d || host.endsWith(`.${d}`)) || /^travelamerica(-[a-z0-9-]+)?\.vercel\.app$/.test(host);

export type SourceRow = {
  source: string; human: number; other: number;
  /** Pages visitors landed on from this source, most first. */
  pages: { path: string; count: number }[];
  /** Exact referring URLs seen for this source, most first. */
  referrers: { url: string; count: number }[];
};

/** Where visitors came from: referring site per page view, split into humans and everyone else.
 *  Only page views recorded after referrer logging started are counted; moves within the site are skipped. */
export function summarizeBySource(entries: VisitEntry[]): SourceRow[] {
  const sources = new Map<string, { source: string; human: number; other: number; pages: Map<string, number>; referrers: Map<string, number> }>();
  for (const e of entries) {
    if (e.referrer === undefined) continue;
    let source = "(direct / no referrer)";
    if (e.referrer) {
      try { source = new URL(e.referrer).hostname.replace(/^www\./, "").toLowerCase(); } catch { source = "(unknown)"; }
      if (isOwnHost(source)) continue;
    }
    const row = sources.get(source) ?? { source, human: 0, other: 0, pages: new Map<string, number>(), referrers: new Map<string, number>() };
    if (e.kind === "human") row.human += 1; else row.other += 1;
    row.pages.set(e.path, (row.pages.get(e.path) ?? 0) + 1);
    if (e.referrer) row.referrers.set(e.referrer, (row.referrers.get(e.referrer) ?? 0) + 1);
    sources.set(source, row);
  }
  const ranked = <K extends string>(m: Map<string, number>, key: K) =>
    [...m].sort((a, b) => b[1] - a[1]).map(([value, count]) => ({ [key]: value, count }) as { [P in K]: string } & { count: number });
  return [...sources.values()]
    .map(r => ({ source: r.source, human: r.human, other: r.other, pages: ranked(r.pages, "path"), referrers: ranked(r.referrers, "url") }))
    .sort((a, b) => b.human - a.human || b.other - a.other);
}

/** Chronological log, one line per visit. */
export function visitsAsText(day: string, entries: VisitEntry[]): string {
  const lines = entries.map(e => [newYorkTime(e.time), e.kind, e.label, e.ip, e.location, e.path, e.referrer ?? "", JSON.stringify(e.userAgent)]
    .concat(e.weight > 1 ? [`(${e.weight} visits, earlier summary format)`] : []).join("\t"));
  return [`# Site visits for ${day} (times in America/New_York)`, "# time\ttype\tidentified_as\tip\tlocation\tpath\treferrer\tuser_agent", ...lines, ""].join("\n");
}
