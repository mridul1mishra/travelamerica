#!/usr/bin/env node
/**
 * send-test-emails.mjs
 * Renders the draft nurturing emails (content/emails/nurturing/*.md)
 * and sends them as TEST emails to one address through SMTP2GO.
 *
 * Usage (from the travelamerica folder):
 *   node scripts/send-test-emails.mjs --list
 *       List every email and version that can be sent.
 *   node scripts/send-test-emails.mjs --only NYC-2
 *       Preview only: writes content/emails/preview/preview.html (overwritten each run). Sends nothing.
 *   node scripts/send-test-emails.mjs --only O0 --to testemail.html
 *       Same, but names the file testemail.html. Sends nothing (even with --send).
 *   node scripts/send-test-emails.mjs --only O0,NYC-2 --to you@example.com --send
 *       Sends those emails to you@example.com with "[TEST]" in the subject.
 *
 * Options:
 *   --to <email>     Address to send the tests to (required with --send).
 *   --to <file.html> Write the preview to content/emails/preview/<file.html> instead of preview.html. Never sends.
 *                    Several emails selected: all of them go into that one file.
 *   --only <ids>     Comma-separated: an email (NYC-2), a city prefix (NYC, LA, ORL, LV, O),
 *                    or one version of an onboarding email (O1:Orlando, O2:"New York").
 *   --send           Actually send. Without it, nothing is sent.
 *   --max <n>        Most emails one run may send (default 10). SMTP2GO free plan: 200/day, 1,000/month.
 *   --name <name>    First name used in the emails (default "Test").
 *   --no-trip        Render as if the member has no trip dates.
 *   --dir <path>     Folder with the email .md files (default content/emails/nurturing).
 *
 * Reads SMTP2GO_API_KEY, SMTP2GO_FROM_EMAIL and SMTP2GO_FROM_NAME from .env.local.
 * Test sends count towards the SMTP2GO quota, like any other email.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'fs';
import { resolve, join } from 'path';

for (const f of ['.env.local', '.env']) {
  if (existsSync(f)) { try { process.loadEnvFile(f); } catch {} }
}

// ---------- options ----------
const argv = process.argv.slice(2);
const opt = (name, fallback = undefined) => {
  const i = argv.indexOf(`--${name}`);
  return i === -1 ? fallback : argv[i + 1];
};
const flag = (name) => argv.includes(`--${name}`);

const DIR = resolve(opt('dir', 'content/emails/nurturing'));
const TO = opt('to');
const ONLY = (opt('only', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
const SEND = flag('send');
const LIST = flag('list');
const MAX = Number(opt('max', '10'));
const NAME = opt('name', 'Test');
const NO_TRIP = flag('no-trip');
const BASE = 'https://www.travelsamericas.com';
const TRIP_START = 'Dec 20';
const CITY_OPT = opt('city', 'NYC');

const CITY = {
  NYC: { name: 'New York', path: 'nyc' },
  LA: { name: 'Los Angeles', path: 'la' },
  'Los Angeles': { name: 'Los Angeles', path: 'la' },
  ORL: { name: 'Orlando', path: 'orlando' },
  Orlando: { name: 'Orlando', path: 'orlando' },
  LV: { name: 'Las Vegas', path: 'lasvegas' },
  'Las Vegas': { name: 'Las Vegas', path: 'lasvegas' },
};

// ---------- parsing ----------
const META = /^\*\*(Buttons|Secondary links?|Profile question|Facts to recheck|Based on|Link sets|Source-matched variants|When the|Insurance link|Picks by city|Closing line|Tags|Sent to|Notes for the build|Never sent again|Subject|Preview|Body)\b/;

function field(lines, key) {
  const l = lines.find((x) => x.startsWith(`**${key}:**`));
  return l ? l.slice(key.length + 5).trim() : '';
}

function block(lines, startRe) {
  const i = lines.findIndex((x) => startRe.test(x));
  if (i === -1) return [];
  const out = [];
  for (let j = i + 1; j < lines.length; j++) {
    const x = lines[j];
    if (META.test(x) || x.startsWith('### ') || x.startsWith('---') || x.startsWith('Closing line:')) break;
    out.push(x);
  }
  return out;
}

function links(line) {
  const out = [];
  const re = /\[([^\]]+)\]\s*→\s*`([^`]+)`/g;
  let m;
  while ((m = re.exec(line))) out.push({ label: m[1], href: m[2] });
  return out;
}

function question(lines) {
  const i = lines.findIndex((x) => x.startsWith('**Profile question'));
  if (i === -1) return null;
  let text = lines[i].replace(/^\*\*Profile question[^:]*:\*\*\s*/, '').trim();
  const qa = [];
  if (!text) { // onboarding style: question on the following lines
    for (let j = i + 1; j < lines.length && !lines[j].startsWith('---') && !lines[j].startsWith('### '); j++) {
      if (lines[j].trim() && !lines[j].startsWith('(') && !lines[j].startsWith('In city') && !lines[j].startsWith('**Facts')) qa.push(lines[j]);
    }
  } else {
    qa.push(text);
    if (lines[i + 1]?.startsWith('*Small text:*')) qa.push(lines[i + 1]);
  }
  return qa.length ? qa : null;
}

function variantFrom(id, label, lines, extra = {}) {
  const bodyStart = /^\*\*Body( \(shell\))?:\*\*/;
  return {
    id,
    variant: label,
    subject: field(lines, 'Subject'),
    preview: field(lines, 'Preview'),
    body: block(lines, bodyStart),
    buttons: links(field(lines, 'Buttons')),
    secondary: links(field(lines, 'Secondary links') || field(lines, 'Secondary link')),
    question: question(lines),
    ...extra,
  };
}

function parseFile(text) {
  const emails = [];
  const sections = text.split(/^## /m).slice(1);
  for (const sec of sections) {
    const lines = sec.split('\n');
    const id = lines[0].split('·')[0].trim();
    const subs = sec.split(/^### /m);
    const head = subs[0].split('\n');
    if (subs.length === 1) { emails.push(variantFrom(id, '', head)); continue; }

    const shared = subs.slice(1).find((s) => s.startsWith('Profile question'));
    const sharedQ = shared ? question(('**Profile question:**\n' + shared.split('\n').slice(1).join('\n')).split('\n')) : null;
    if (head.some((x) => x.startsWith('**Subject:**'))) { // single email whose question sits in its own ### section (O2)
      const v = variantFrom(id, '', head);
      if (!v.question) v.question = sharedQ;
      emails.push(v);
      continue;
    }

    for (const s of subs.slice(1)) {
      const sl = s.split('\n');
      const title = sl[0].trim();
      if (title.startsWith('Profile question')) continue;
      const multi = sl.filter((x) => /^\*\*Subject \(([^)]+)\):\*\*/.test(x));
      if (multi.length) { // O1 "city known": one version per city, picks from the table
        const shell = block(sl, /^\*\*Body \(shell\):\*\*/);
        const closing = (sl.find((x) => x.startsWith('Closing line:')) || '').replace('Closing line:', '').trim();
        const rows = sl.filter((x) => x.startsWith('| ') && !x.startsWith('| City') && !x.startsWith('| ---'));
        const headerCells = (sl.find((x) => x.startsWith('| City')) || '').split('|').slice(2, -1).map((c) => c.trim());
        for (const m of multi) {
          const city = m.match(/\(([^)]+)\)/)[1];
          const row = rows.find((r) => r.split('|')[1].trim() === city);
          const cells = row ? row.split('|').slice(2, -1).map((c) => c.trim()) : [];
          const picks = cells.map((c, k) => `- **${headerCells[k].replace(/^\d+\.\s*/, '')}:** ${c}`);
          const body = shell.flatMap((x) => (x.includes('{{three picks for the city}}') ? picks : [x]));
          if (closing) body.push('', closing);
          emails.push({
            id, variant: city, city,
            subject: m.replace(/^\*\*Subject \([^)]+\):\*\*\s*/, ''),
            preview: field(sl, 'Preview'),
            body, buttons: [], secondary: [], question: question(sl) || sharedQ,
          });
        }
        continue;
      }
      if (!sl.some((x) => x.startsWith('**Subject'))) continue;
      const v = variantFrom(id, title.replace(/\s*\(.*\)$/, ''), sl);
      if (!v.question) v.question = sharedQ;
      emails.push(v);
    }
  }
  return emails;
}

// ---------- rendering ----------
// Same header as live member emails (app/lib/email-brand.ts). Preview files embed the local logo file,
// so they show it wherever they're opened (even a copy shared elsewhere); sent tests use the live one.
const LOGO_SRC = SEND ? `${BASE}/email/travels-americas-logo.png`
  : `data:image/png;base64,${readFileSync(resolve('public/email/travels-americas-logo.png')).toString('base64')}`;
const LOGO_HEADER = `<a href="${BASE}/" style="display:block;text-decoration:none"><img src="${LOGO_SRC}" alt="Travels Americas" width="220" height="52" style="display:block;width:220px;max-width:60%;height:auto;border:0"/></a><hr style="border:none;border-top:2px solid #b22234;margin:16px 0 24px"/>`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const url = (p) => (p.startsWith('http') ? p : BASE + p);

function cityOf(e) {
  const key = e.city || e.variant || e.id.split('-')[0];
  if (CITY[key]) return CITY[key];
  if (key === 'NYC' || /new york/i.test(key)) return CITY.NYC;
  return CITY[CITY_OPT] || CITY[CITY_OPT.toUpperCase()] || CITY.NYC;
}

function merge(s, e) {
  const c = cityOf(e);
  s = s.replace(/\{\{email_token\}\}/g, 'TEST-TOKEN')
    .replace(/\{\{guide_title\}\}/g, 'NYC safety guide')
    .replace(/\{\{guide_path\}\}/g, '/destination/nyc/nyc-safety-guide');
  s = s.replace(/\{\{first_name\}\}/g, NAME)
    .replace(/\{\{city\}\}/g, c.name)
    .replace(/\{\{city_path\}\}/g, c.path)
    .replace(/\{\{trip_start\}\}/g, TRIP_START)
    .replace(/\{\{3 guide links chosen by sign-up source\}\}/g, '_[3 guide links chosen by the sign-up source appear here]_');
  s = s.replace(/\{\{(?:T-30 only|if trip_start):\s*([^}]*)\}\}/g, (_, inner) => (NO_TRIP ? '' : inner));
  return s;
}

function inline(s) {
  let h = esc(s);
  h = h.replace(/\*\*\[([^\]]+)\]\*\*\s*→\s*`([^`]+)`/g, (_, l, p) => `<a href="${url(p)}" style="color:#0f766e;font-weight:700">${l}</a>`);
  h = h.replace(/\[([^\]]+)\]\s*→\s*`([^`]+)`/g, (_, l, p) => `<a href="${url(p)}" style="color:#0f766e">${l}</a>`);
  h = h.replace(/→\s*`([^`]+)`/g, (_, p) => `<a href="${url(p)}" style="color:#0f766e">Read more</a>`);
  h = h.replace(/→\s*\[([^\]]+)\]/g, (_, l) => `<a href="${BASE}/" style="color:#0f766e">${l}</a>`);
  h = h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  h = h.replace(/(^|[\s(])_([^_]+)_/g, '$1<em style="color:#6b7280">$2</em>');
  h = h.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return h;
}

function bodyHtml(lines) {
  const out = []; let list = null; let para = [];
  const flushPara = () => { if (para.length) { out.push(`<p style="margin:0 0 14px">${inline(para.join(' '))}</p>`); para = []; } };
  const flushList = () => { if (list) { out.push(`<${list.t} style="margin:0 0 14px;padding-left:22px">${list.items.map((i) => `<li style="margin:0 0 6px">${inline(i)}</li>`).join('')}</${list.t}>`); list = null; } };
  for (const raw of lines) {
    const l = raw.trim();
    if (!l) { flushPara(); flushList(); continue; }
    const ul = l.match(/^- (.*)/); const ol = l.match(/^\d+\.\s+(.*)/);
    if (ul || ol) {
      flushPara();
      const t = ul ? 'ul' : 'ol';
      if (!list || list.t !== t) { flushList(); list = { t, items: [] }; }
      list.items.push((ul || ol)[1]);
    } else { flushList(); para.push(l); }
  }
  flushPara(); flushList();
  return out.join('\n');
}

function render(e) {
  const m = (s) => merge(s, e);
  const body = bodyHtml(e.body.map(m).filter((x) => x.trim() !== '' || true));
  const btn = (b, primary) => `<a href="${url(b.href)}" style="display:inline-block;margin:0 8px 10px 0;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:700;${primary ? 'background:#0f172a;color:#ffffff' : 'background:#f1f5f9;color:#0f172a;border:1px solid #cbd5e1'}">${esc(b.label)}</a>`;
  const buttons = e.buttons.length ? `<div style="margin:6px 0 10px">${e.buttons.map((b, i) => btn(b, i === 0)).join('')}</div>` : '';
  const secondary = e.secondary.length ? `<p style="margin:0 0 14px;font-size:14px">${e.secondary.map((b) => `<a href="${url(b.href)}" style="color:#0f766e">${esc(b.label)}</a>`).join(' · ')}</p>` : '';
  let q = '';
  if (e.question) {
    const [qLine, ...rest] = e.question.map(m);
    const mq = qLine.match(/^\*\*([^*]+)\*\*\s*(.*)$/);
    const qText = mq ? mq[1] : qLine;
    const chipsSrc = mq ? mq[2] : '';
    const chips = [...chipsSrc.matchAll(/\[([^\]]+)\](?:\s*→\s*`([^`]+)`)?/g)].map((c) => `<a href="${c[2] ? url(c[2]) : BASE + '/'}" style="display:inline-block;margin:0 6px 8px 0;padding:7px 12px;border:1px solid #0f766e;border-radius:999px;color:#0f766e;text-decoration:none;font-size:14px">${esc(c[1])}</a>`).join('');
    const extra = rest.filter((x) => !/^\[/.test(x.trim())).map((x) => `<p style="margin:4px 0 0;font-size:13px;color:#6b7280">${inline(x.replace(/^\*Small text:\*\s*/, ''))}</p>`).join('');
    const chipLines = rest.filter((x) => /^\[/.test(x.trim())).map((x) => [...x.matchAll(/\[([^\]]+)\]/g)].map((c) => `<a href="${BASE}/" style="display:inline-block;margin:0 6px 8px 0;padding:7px 12px;border:1px solid #0f766e;border-radius:999px;color:#0f766e;text-decoration:none;font-size:14px">${esc(c[1])}</a>`).join('')).join('');
    q = `<div style="margin:18px 0;padding:16px;border-radius:10px;background:#f0fdfa"><p style="margin:0 0 10px;font-weight:700">${inline(qText)}</p>${chips}${chipLines}${extra}</div>`;
  }
  const cities = ['nyc:New York', 'la:Los Angeles', 'orlando:Orlando', 'lasvegas:Las Vegas'].map((c) => { const [p, n] = c.split(':'); return `<a href="${BASE}/destination/${p}" style="color:#0f766e">${n}</a>`; }).join(' · ');
  const label = `${e.id}${e.variant ? ' · ' + e.variant : ''}`;
  const html = `<!doctype html><html><body style="margin:0;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
<div style="display:none;max-height:0;overflow:hidden">${esc(m(e.preview))}</div>
<div style="max-width:600px;margin:0 auto;padding:24px 16px">
<div style="margin:0 0 12px;padding:8px 12px;border-radius:8px;background:#fef3c7;color:#92400e;font-size:13px"><strong>TEST</strong> · ${esc(label)} · Draft for approval. Links point to the live site; links with TEST-TOKEN go to pages that are not built yet.</div>
<div style="background:#ffffff;border-radius:12px;padding:28px 24px;font-size:16px;line-height:1.55">
${LOGO_HEADER}
${body}
${buttons}
${secondary}
${q}
</div>
${e.id === 'O0' || e.id === 'G1' ? '' : `<p style="margin:18px 0 6px;font-size:13px;color:#475569">Planning a different city? ${cities}</p>`}
<p style="margin:0;font-size:12px;color:#64748b">You're getting this because you created a free account at TravelsAmericas.com.<br>Travels Americas · ${esc(process.env.POSTAL_ADDRESS || '[postal address]')}<br><a href="${BASE}/profile/emails" style="color:#64748b">Manage emails</a> · <a href="${BASE}/email/unsubscribe/TEST-TOKEN" style="color:#64748b">Unsubscribe</a></p>
</div></body></html>`;
  const text = [label, '', ...e.body.map(m), '', ...e.buttons.map((b) => `${b.label}: ${url(b.href)}`)].join('\n').replace(/\*\*|`/g, '');
  return { subject: `[TEST] ${m(e.subject)}`, html, text, label };
}

// ---------- main ----------
if (!existsSync(DIR)) { console.error(`Email folder not found: ${DIR}\nRun the script from the travelamerica folder, or use --dir.`); process.exit(1); }
const files = readdirSync(DIR).filter((f) => /^(onboarding|service|welcome-series|library-.*)\.md$/.test(f)).sort();
let emails = files.flatMap((f) => parseFile(readFileSync(join(DIR, f), 'utf8')));

const matches = (e) => !ONLY.length || ONLY.some((o) => {
  const [id, ver] = o.split(':');
  if (ver) return e.id.toLowerCase() === id.toLowerCase() && (e.variant || '').toLowerCase().startsWith(ver.toLowerCase());
  return e.id.toLowerCase() === id.toLowerCase() || e.id.toLowerCase().startsWith(id.toLowerCase() + '-') || (id.toLowerCase() === 'o' && /^O\d/.test(e.id));
});
emails = emails.filter(matches);

if (LIST || !emails.length) {
  console.log(`${emails.length} email(s) found in ${DIR}${ONLY.length ? ` matching ${ONLY.join(',')}` : ''}:`);
  for (const e of emails) console.log(`  ${(e.id + (e.variant ? ':' + e.variant : '')).padEnd(22)} ${e.subject}`);
  process.exit(0);
}

const rendered = emails.map((e) => ({ e, ...render(e) }));
const outDir = resolve('content/emails/preview');
mkdirSync(outDir, { recursive: true });

// One preview file per run: content/emails/preview/preview.html (or the name given with --to file.html).
// Several emails go into the same file, one after another.
function previewPage(list) {
  if (list.length === 1) return list[0].html;
  const inner = (h) => h.replace(/^[\s\S]*?<body[^>]*>/, '').replace(/<\/body>[\s\S]*$/, '');
  const parts = list.map((r) => `<div style="max-width:640px;margin:32px auto 0;padding:0 16px;font-family:Arial,Helvetica,sans-serif"><p style="margin:0;font-size:13px;color:#475569"><strong>${esc(r.label)}</strong></p><p style="margin:2px 0 0;font-size:15px;color:#0f172a">Subject: ${esc(r.subject)}</p></div>${inner(r.html)}<hr style="max-width:640px;margin:24px auto;border:0;border-top:2px dashed #cbd5e1">`);
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Email previews</title></head><body style="margin:0;background:#f8fafc;color:#0f172a">${parts.join('')}</body></html>`;
}
const toFile = TO && /\.html?$/i.test(TO);
const previewName = toFile ? TO.replace(/^.*[\\/]/, '').replace(/\.html?$/i, '') + '.html' : 'preview.html';
writeFileSync(join(outDir, previewName), previewPage(rendered));
console.log(`Wrote ${rendered.length === 1 ? rendered[0].label : rendered.length + ' emails'} to ${join(outDir, previewName)}`);
if (toFile) { console.log('Nothing was sent.'); process.exit(0); }

if (!SEND) { console.log('Preview only. Add --to you@example.com --send to send them.'); process.exit(0); }
if (!TO || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(TO)) { console.error('Add --to with a valid email address.'); process.exit(1); }
if (rendered.length > MAX) { console.error(`${rendered.length} emails selected, but --max is ${MAX}. Narrow --only or raise --max (free plan: 200/day).`); process.exit(1); }

const apiKey = process.env.SMTP2GO_API_KEY?.trim();
const fromEmail = process.env.SMTP2GO_FROM_EMAIL?.trim() || 'info@travelsamericas.com';
const fromName = process.env.SMTP2GO_FROM_NAME?.trim() || 'Travels Americas';
if (!apiKey) { console.error('SMTP2GO_API_KEY is not set in .env.local.'); process.exit(1); }

let ok = 0;
for (const r of rendered) {
  const res = await fetch('https://api.smtp2go.com/v3/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Smtp2go-Api-Key': apiKey },
    body: JSON.stringify({ sender: `${fromName} <${fromEmail}>`, to: [TO], subject: r.subject, html_body: r.html, text_body: r.text }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok && data?.data?.succeeded === 1) { ok++; console.log(`Sent    ${r.label}`); }
  else console.error(`FAILED  ${r.label}: ${res.status} ${JSON.stringify(data?.data?.error || data?.data || data).slice(0, 200)}`);
  await new Promise((r2) => setTimeout(r2, 1000));
}
console.log(`${ok} of ${rendered.length} sent to ${TO} from ${fromEmail}.`);
