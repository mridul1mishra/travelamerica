// Turns content/planning-guide/guide.txt (written in Markdown) into blocks the guide page renders. It covers the
// Markdown the guide uses (## and ### headings, paragraphs, **bold**, [links](url), bulleted
// and numbered lists, tables and blockquotes) and nothing more, so no Markdown package is
// needed. "Map idea" notes for the design team are left out of the page.

export const SITE_ORIGIN = "https://www.travelsamericas.com";

export type Inline =
  | { type: "text"; text: string }
  | { type: "strong"; children: Inline[] }
  | { type: "link"; href: string; external: boolean; children: Inline[] };

export type Block =
  | { type: "heading"; level: 2 | 3; id: string; text: string }
  | { type: "paragraph"; content: Inline[] }
  | { type: "list"; ordered: boolean; start: number; items: Inline[][] }
  | { type: "table"; header: Inline[][] | null; rows: Inline[][][] }
  | { type: "quote"; content: Inline[] };

export type GuideSection = { id: string; title: string; city: boolean; blocks: Block[] };
export type PlanningGuide = { title: string; subtitle: string; sections: GuideSection[] };

const CITIES = new Set(["New York City", "Los Angeles", "Orlando", "Las Vegas"]);

export function slugify(text: string): string {
  return text.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

/** Our own absolute links become site paths, so they work on preview deployments too. */
export function resolveHref(href: string): { href: string; external: boolean } {
  if (href.startsWith(SITE_ORIGIN)) return { href: href.slice(SITE_ORIGIN.length) || "/", external: false };
  if (href.startsWith("/") && !href.startsWith("//")) return { href, external: false };
  if (/^https?:\/\//.test(href)) return { href, external: true };
  return { href: "#", external: false };
}

export function parseInline(source: string): Inline[] {
  const result: Inline[] = [];
  const pattern = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (const match of source.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) result.push({ type: "text", text: source.slice(last, index) });
    if (match[1] !== undefined) result.push({ type: "strong", children: parseInline(match[1]) });
    else result.push({ type: "link", ...resolveHref(match[3]), children: parseInline(match[2]) });
    last = index + match[0].length;
  }
  if (last < source.length) result.push({ type: "text", text: source.slice(last) });
  return result;
}

function inlineText(content: Inline[]): string {
  return content.map(part => part.type === "text" ? part.text : inlineText(part.children)).join("");
}

const cells = (row: string) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(cell => cell.trim());
const isTableRule = (line: string) => /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?$/.test(line.trim());
const listItem = (line: string) => line.match(/^\s*(?:([-*])|(\d+)\.)\s+(.*)$/);

export function parseGuide(markdown: string): PlanningGuide {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  let title = "";
  let subtitle = "";
  const sections: GuideSection[] = [];
  let current: GuideSection | null = null;
  const usedIds = new Set<string>();

  const uniqueId = (base: string) => {
    let id = base || "section";
    for (let n = 2; usedIds.has(id); n += 1) id = `${base}-${n}`;
    usedIds.add(id);
    return id;
  };
  const push = (block: Block) => { if (current) current.blocks.push(block); };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed || /^-{3,}$/.test(trimmed)) continue;

    const heading = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      if (level === 1) { title = text; continue; }
      if (level === 2) {
        current = { id: uniqueId(slugify(text)), title: text, city: CITIES.has(text), blocks: [] };
        sections.push(current);
        continue;
      }
      push({ type: "heading", level: 3, id: uniqueId(`${current?.id ?? ""}-${slugify(text)}`), text });
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) quote.push(lines[i++].trim().replace(/^>\s?/, ""));
      i -= 1;
      const text = quote.join(" ");
      if (!/^\*\*Map idea:?\*\*/i.test(text)) push({ type: "quote", content: parseInline(text) });
      continue;
    }

    if (trimmed.startsWith("|")) {
      const rows: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(lines[i++]);
      i -= 1;
      const hasHeader = rows.length > 1 && isTableRule(rows[1]);
      const headCells = hasHeader ? cells(rows[0]) : null;
      const body = (hasHeader ? rows.slice(2) : rows).map(row => cells(row).map(parseInline));
      const header = headCells && headCells.some(Boolean) ? headCells.map(parseInline) : null;
      push({ type: "table", header, rows: body });
      continue;
    }

    const item = listItem(line);
    if (item) {
      const ordered = item[2] !== undefined;
      const start = ordered ? Number(item[2]) : 1;
      const items: Inline[][] = [];
      while (i < lines.length) {
        const next = listItem(lines[i]);
        if (!next || (next[2] !== undefined) !== ordered) break;
        let text = next[3];
        // A wrapped line that isn't a new item or block belongs to the item above.
        while (i + 1 < lines.length && lines[i + 1].trim() && !listItem(lines[i + 1])
          && !/^(#|\||>)/.test(lines[i + 1].trim())) text += ` ${lines[++i].trim()}`;
        items.push(parseInline(text));
        i += 1;
      }
      i -= 1;
      push({ type: "list", ordered, start, items });
      continue;
    }

    const paragraph = [trimmed];
    while (i + 1 < lines.length && lines[i + 1].trim() && !listItem(lines[i + 1])
      && !/^(#|\||>|-{3,}$)/.test(lines[i + 1].trim())) paragraph.push(lines[++i].trim());
    const content = parseInline(paragraph.join(" "));
    if (!current) { if (!subtitle) subtitle = inlineText(content); continue; }
    push({ type: "paragraph", content });
  }

  return { title, subtitle, sections };
}
