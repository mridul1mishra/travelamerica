// Reads the approved nurturing emails from content/emails/nurturing/*.md and renders them for one member.
// The parsing and layout follow scripts/send-test-emails.mjs (the preview tool the owner approved the
// emails from), so a sent email matches its preview; only the test banner and test values differ.
// Safe for tests: no server-only imports; the caller passes the file text.

export type Link = { label: string; href: string };
export type Draft = {
  id: string; variant: string; city?: string;
  subject: string; preview: string; body: string[];
  buttons: Link[]; secondary: Link[]; question: string[] | null;
};

const META = /^\*\*(Buttons|Secondary links?|Profile question|Facts to recheck|Based on|Link sets|Source-matched variants|When the|Insurance link|Picks by city|Closing line|Tags|Sent to|Notes for the build|Never sent again|Subject|Preview|Body)\b/;

function field(lines: string[], key: string): string {
  const l = lines.find((x) => x.startsWith(`**${key}:**`));
  return l ? l.slice(key.length + 5).trim() : "";
}
function block(lines: string[], startRe: RegExp): string[] {
  const i = lines.findIndex((x) => startRe.test(x));
  if (i === -1) return [];
  const out: string[] = [];
  for (let j = i + 1; j < lines.length; j++) {
    const x = lines[j];
    if (META.test(x) || x.startsWith("### ") || x.startsWith("---") || x.startsWith("Closing line:")) break;
    out.push(x);
  }
  return out;
}
function links(line: string): Link[] {
  const out: Link[] = [];
  const re = /\[([^\]]+)\]\s*→\s*`([^`]+)`/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) out.push({ label: m[1], href: m[2] });
  return out;
}
function question(lines: string[]): string[] | null {
  const i = lines.findIndex((x) => x.startsWith("**Profile question"));
  if (i === -1) return null;
  const text = lines[i].replace(/^\*\*Profile question[^:]*:\*\*\s*/, "").trim();
  const qa: string[] = [];
  if (!text) {
    for (let j = i + 1; j < lines.length && !lines[j].startsWith("---") && !lines[j].startsWith("### "); j++) {
      if (lines[j].trim() && !lines[j].startsWith("(") && !lines[j].startsWith("In city") && !lines[j].startsWith("**Facts")) qa.push(lines[j]);
    }
  } else {
    qa.push(text);
    if (lines[i + 1]?.startsWith("*Small text:*")) qa.push(lines[i + 1]);
  }
  return qa.length ? qa : null;
}
function variantFrom(id: string, label: string, lines: string[]): Draft {
  return {
    id, variant: label,
    subject: field(lines, "Subject"), preview: field(lines, "Preview"),
    body: block(lines, /^\*\*Body( \(shell\))?:\*\*/),
    buttons: links(field(lines, "Buttons")),
    secondary: links(field(lines, "Secondary links") || field(lines, "Secondary link")),
    question: question(lines),
  };
}

/** All emails (and city versions) in one nurturing .md file. */
export function parseDrafts(text: string): Draft[] {
  const emails: Draft[] = [];
  for (const sec of text.split(/^## /m).slice(1)) {
    const lines = sec.split("\n");
    const id = lines[0].split("·")[0].trim();
    const subs = sec.split(/^### /m);
    const head = subs[0].split("\n");
    if (subs.length === 1) { emails.push(variantFrom(id, "", head)); continue; }
    const shared = subs.slice(1).find((s) => s.startsWith("Profile question"));
    const sharedQ = shared ? question(("**Profile question:**\n" + shared.split("\n").slice(1).join("\n")).split("\n")) : null;
    if (head.some((x) => x.startsWith("**Subject:**"))) {
      const v = variantFrom(id, "", head);
      if (!v.question) v.question = sharedQ;
      emails.push(v);
      continue;
    }
    for (const s of subs.slice(1)) {
      const sl = s.split("\n");
      const title = sl[0].trim();
      if (title.startsWith("Profile question")) continue;
      const multi = sl.filter((x) => /^\*\*Subject \(([^)]+)\):\*\*/.test(x));
      if (multi.length) {
        const shell = block(sl, /^\*\*Body \(shell\):\*\*/);
        const closing = (sl.find((x) => x.startsWith("Closing line:")) || "").replace("Closing line:", "").trim();
        const rows = sl.filter((x) => x.startsWith("| ") && !x.startsWith("| City") && !x.startsWith("| ---"));
        const headerCells = (sl.find((x) => x.startsWith("| City")) || "").split("|").slice(2, -1).map((c) => c.trim());
        for (const m of multi) {
          const city = m.match(/\(([^)]+)\)/)![1];
          const row = rows.find((r) => r.split("|")[1].trim() === city);
          const cells = row ? row.split("|").slice(2, -1).map((c) => c.trim()) : [];
          const picks = cells.map((c, k) => `- **${headerCells[k].replace(/^\d+\.\s*/, "")}:** ${c}`);
          const body = shell.flatMap((x) => (x.includes("{{three picks for the city}}") ? picks : [x]));
          if (closing) body.push("", closing);
          emails.push({
            id, variant: city, city, subject: m.replace(/^\*\*Subject \([^)]+\):\*\*\s*/, ""),
            preview: field(sl, "Preview"), body, buttons: [], secondary: [], question: question(sl) || sharedQ,
          });
        }
        continue;
      }
      if (!sl.some((x) => x.startsWith("**Subject"))) continue;
      const v = variantFrom(id, title.replace(/\s*\(.*\)$/, ""), sl);
      if (!v.question) v.question = sharedQ;
      emails.push(v);
    }
  }
  return emails;
}

// ---------- rendering ----------
export type RenderContext = {
  base: string;               // https://www.travelsamericas.com
  token: string;              // the email's signed token (app/lib/email-link-token.ts)
  firstName: string;          // "there" when unknown
  city: { name: string; path: string };
  tripStart: string | null;   // e.g. "Mar 14"; null when unknown
  anchoredT30: boolean;       // NYC-2 sent 30 days before a known trip: show the "Your trip starts" line
  logoUrl: string;
  postalAddress: string;
  unsubscribeUrl: string;
  manageUrl: string;
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Answer links for profile questions whose chips have no link of their own in the drafts. */
const CHIP_ANSWERS: Record<string, [string, string]> = {
  "Under $150": ["budget", "under-150"], "$150–250": ["budget", "150-250"], "$250–400": ["budget", "250-400"], "$400+": ["budget", "400-plus"],
  "Food": ["interests", "food"], "Museums": ["interests", "museums"], "Shows": ["interests", "shows"], "Nightlife": ["interests", "nightlife"],
  "Shopping": ["interests", "shopping"], "Outdoors": ["interests", "outdoors"],
  "Night safety": ["concern", "night"], "The subway": ["concern", "transit"], "Metro": ["concern", "transit"], "Which areas to avoid": ["concern", "areas"],
  "Scams": ["concern", "scams"], "None really": ["concern", "none"],
};

export function renderDraft(e: Draft, ctx: RenderContext): { subject: string; html: string; text: string } {
  const url = (p: string) => (p.startsWith("http") ? p : ctx.base + p);
  const merge = (s0: string) => {
    let s = s0.replace(/\{\{email_token\}\}/g, ctx.token)
      .replace(/\{\{first_name\}\}/g, ctx.firstName)
      .replace(/\{\{city\}\}/g, ctx.city.name)
      .replace(/\{\{city_path\}\}/g, ctx.city.path)
      .replace(/\{\{trip_start\}\}/g, ctx.tripStart ?? "");
    s = s.replace(/\{\{T-30 only:\s*([^}]*)\}\}/g, (_, inner) => (ctx.anchoredT30 && ctx.tripStart ? inner : ""));
    s = s.replace(/\{\{if trip_start:\s*([^}]*)\}\}/g, (_, inner) => (ctx.tripStart ? inner : ""));
    return s;
  };
  const inline = (s: string) => {
    let h = esc(s);
    h = h.replace(/\*\*\[([^\]]+)\]\*\*\s*→\s*`([^`]+)`/g, (_, l, p) => `<a href="${url(p)}" style="color:#0f766e;font-weight:700">${l}</a>`);
    h = h.replace(/\[([^\]]+)\]\s*→\s*`([^`]+)`/g, (_, l, p) => `<a href="${url(p)}" style="color:#0f766e">${l}</a>`);
    h = h.replace(/→\s*`([^`]+)`/g, (_, p) => `<a href="${url(p)}" style="color:#0f766e">Read more</a>`);
    h = h.replace(/→\s*\[([^\]]+)\]/g, (_, l) => `<a href="${ctx.base}/" style="color:#0f766e">${l}</a>`);
    h = h.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    h = h.replace(/(^|[\s(])_([^_]+)_/g, '$1<em style="color:#6b7280">$2</em>');
    h = h.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    return h;
  };
  const bodyHtml = (lines: string[]) => {
    const out: string[] = []; let list: { t: string; items: string[] } | null = null; let para: string[] = [];
    const flushPara = () => { if (para.length) { out.push(`<p style="margin:0 0 14px">${inline(para.join(" "))}</p>`); para = []; } };
    const flushList = () => { if (list) { out.push(`<${list.t} style="margin:0 0 14px;padding-left:22px">${list.items.map((i) => `<li style="margin:0 0 6px">${inline(i)}</li>`).join("")}</${list.t}>`); list = null; } };
    for (const raw of lines) {
      const l = raw.trim();
      if (!l) { flushPara(); flushList(); continue; }
      const ul = l.match(/^- (.*)/); const ol = l.match(/^\d+\.\s+(.*)/);
      if (ul || ol) {
        flushPara();
        const t = ul ? "ul" : "ol";
        if (!list || list.t !== t) { flushList(); list = { t, items: [] }; }
        list.items.push((ul || ol)![1]);
      } else { flushList(); para.push(l); }
    }
    flushPara(); flushList();
    return out.join("\n");
  };
  const chip = (label: string, href: string) =>
    `<a href="${href}" style="display:inline-block;margin:0 6px 8px 0;padding:7px 12px;border:1px solid #0f766e;border-radius:999px;color:#0f766e;text-decoration:none;font-size:14px">${esc(label)}</a>`;
  // A chip without its own link: the matching answer page, else the member home (answers can be given there).
  const chipHref = (label: string) => {
    const a = CHIP_ANSWERS[label];
    return a ? `${ctx.base}/email/answer/${a[0]}/${ctx.token}/${a[1]}` : `${ctx.base}/profile`;
  };

  const body = bodyHtml(e.body.map(merge));
  const btn = (b: Link, primary: boolean) => `<a href="${url(merge(b.href))}" style="display:inline-block;margin:0 8px 10px 0;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:700;${primary ? "background:#0f172a;color:#ffffff" : "background:#f1f5f9;color:#0f172a;border:1px solid #cbd5e1"}">${esc(b.label)}</a>`;
  const buttons = e.buttons.length ? `<div style="margin:6px 0 10px">${e.buttons.map((b, i) => btn(b, i === 0)).join("")}</div>` : "";
  const secondary = e.secondary.length ? `<p style="margin:0 0 14px;font-size:14px">${e.secondary.map((b) => `<a href="${url(merge(b.href))}" style="color:#0f766e">${esc(b.label)}</a>`).join(" · ")}</p>` : "";
  let q = "";
  if (e.question) {
    const [qLine, ...rest] = e.question.map(merge);
    const mq = qLine.match(/^\*\*([^*]+)\*\*\s*(.*)$/);
    const qText = mq ? mq[1] : qLine;
    const chipsSrc = mq ? mq[2] : "";
    const chips = [...chipsSrc.matchAll(/\[([^\]]+)\](?:\s*→\s*`([^`]+)`)?/g)].map((c) => chip(c[1], c[2] ? url(c[2]) : chipHref(c[1]))).join("");
    const extra = rest.filter((x) => !/^\[/.test(x.trim())).map((x) => `<p style="margin:4px 0 0;font-size:13px;color:#6b7280">${inline(x.replace(/^\*Small text:\*\s*/, ""))}</p>`).join("");
    const chipLines = rest.filter((x) => /^\[/.test(x.trim())).map((x) => [...x.matchAll(/\[([^\]]+)\]/g)].map((c) => chip(c[1], chipHref(c[1]))).join("")).join("");
    q = `<div style="margin:18px 0;padding:16px;border-radius:10px;background:#f0fdfa"><p style="margin:0 0 10px;font-weight:700">${inline(qText)}</p>${chips}${chipLines}${extra}</div>`;
  }
  const cities = [["nyc", "New York"], ["la", "Los Angeles"], ["orlando", "Orlando"], ["lasvegas", "Las Vegas"]]
    .map(([p, n]) => `<a href="${ctx.base}/destination/${p}" style="color:#0f766e">${n}</a>`).join(" · ");
  const header = `<a href="${ctx.base}/" style="display:block;text-decoration:none"><img src="${ctx.logoUrl}" alt="Travels Americas" width="220" height="52" style="display:block;width:220px;max-width:60%;height:auto;border:0"/></a><hr style="border:none;border-top:2px solid #b22234;margin:16px 0 24px"/>`;
  const html = `<!doctype html><html><body style="margin:0;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
<div style="display:none;max-height:0;overflow:hidden">${esc(merge(e.preview))}</div>
<div style="max-width:600px;margin:0 auto;padding:24px 16px">
<div style="background:#ffffff;border-radius:12px;padding:28px 24px;font-size:16px;line-height:1.55">
${header}
${body}
${buttons}
${secondary}
${q}
</div>
${e.id === "O0" || e.id === "G1" ? "" : `<p style="margin:18px 0 6px;font-size:13px;color:#475569">Planning a different city? ${cities}</p>`}
<p style="margin:0;font-size:12px;color:#64748b">You're getting this because you created a free account at TravelsAmericas.com.<br>Travels Americas${ctx.postalAddress ? ` · ${esc(ctx.postalAddress)}` : ""}<br><a href="${ctx.manageUrl}" style="color:#64748b">Manage emails</a> · <a href="${ctx.unsubscribeUrl}" style="color:#475569">Unsubscribe from these emails</a></p>
</div></body></html>`;
  const text = [...e.body.map(merge), "", ...e.buttons.map((b) => `${b.label}: ${url(merge(b.href))}`), "", `Unsubscribe: ${ctx.unsubscribeUrl}`]
    .join("\n").replace(/\*\*|`/g, "").replace(/\[([^\]]+)\]\s*→\s*([^\s]+)/g, "$1: $2");
  return { subject: merge(e.subject), html, text };
}
