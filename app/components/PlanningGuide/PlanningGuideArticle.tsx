import Link from "next/link";
import type { ReactNode } from "react";
import type { Block, Inline, PlanningGuide } from "@/app/lib/planning-guide";
import styles from "./PlanningGuide.module.css";

type Props = { guide: PlanningGuide; pdfHref: string; updated: string; notice?: ReactNode };

function renderInline(content: Inline[], key = ""): ReactNode[] {
  return content.map((part, index) => {
    const k = `${key}${index}`;
    if (part.type === "text") return part.text;
    if (part.type === "strong") return <strong key={k}>{renderInline(part.children, `${k}-`)}</strong>;
    if (part.external) {
      return <a key={k} href={part.href} target="_blank" rel="noopener noreferrer">{renderInline(part.children, `${k}-`)}</a>;
    }
    return <Link key={k} prefetch={false} href={part.href}>{renderInline(part.children, `${k}-`)}</Link>;
  });
}

function plainText(content: Inline[]): string {
  return content.map(part => part.type === "text" ? part.text : plainText(part.children)).join("");
}

function renderTable(block: Extract<Block, { type: "table" }>, key: string) {
  const columns = block.header?.length ?? block.rows[0]?.length ?? 0;
  // Wide comparison tables become one card per row, which reads far better on a phone.
  if (block.header && columns > 3) {
    return <div key={key} className={styles.cards}>
      {block.rows.map((row, r) => <section key={r} className={styles.card}>
        <h4>{renderInline(row[0])}</h4>
        <dl>
          {row.slice(1).map((cell, c) => <div key={c}>
            <dt>{renderInline(block.header![c + 1] ?? [])}</dt>
            <dd>{renderInline(cell)}</dd>
          </div>)}
        </dl>
      </section>)}
    </div>;
  }
  if (!block.header) {
    return <dl key={key} className={styles.facts}>
      {block.rows.map((row, r) => <div key={r}>
        <dt>{renderInline(row[0] ?? [])}</dt>
        <dd>{renderInline(row[1] ?? [])}</dd>
      </div>)}
    </dl>;
  }
  // On phones each row stacks, with the column name shown above each value (see the CSS).
  const labels = block.header.map(cell => plainText(cell));
  return <div key={key} className={styles.tableWrap}>
    <table className={styles.table}>
      <thead><tr>{block.header.map((cell, c) => <th key={c} scope="col">{renderInline(cell)}</th>)}</tr></thead>
      <tbody>{block.rows.map((row, r) => <tr key={r}>
        {row.map((cell, c) => c === 0
          ? <th key={c} scope="row">{renderInline(cell)}</th>
          : <td key={c} data-label={labels[c]}>{renderInline(cell)}</td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}

function renderBlock(block: Block, key: string): ReactNode {
  switch (block.type) {
    case "heading": return <h3 key={key} id={block.id} className={styles.subheading}>{block.text}</h3>;
    case "paragraph": return <p key={key}>{renderInline(block.content)}</p>;
    case "quote": return <blockquote key={key}>{renderInline(block.content)}</blockquote>;
    case "table": return renderTable(block, key);
    case "list": {
      const items = block.items.map((item, i) => <li key={i}>{renderInline(item)}</li>);
      return block.ordered
        ? <ol key={key} start={block.start === 1 ? undefined : block.start}>{items}</ol>
        : <ul key={key}>{items}</ul>;
    }
  }
}

export default function PlanningGuideArticle({ guide, pdfHref, updated, notice }: Props) {
  const contents = <ol className={styles.tocList}>
    {guide.sections.map(section => <li key={section.id} className={section.city ? styles.tocCity : undefined}>
      <a href={`#${section.id}`}>{section.title}</a>
    </li>)}
  </ol>;

  return <article className={styles.guide}>
    <header className={styles.hero}>
      <p className={styles.eyebrow}>Your free planning guide</p>
      <h1>{guide.title}</h1>
      {guide.subtitle && <p className={styles.cities}>{guide.subtitle}</p>}
      <p className={styles.updated}>Updated {updated}</p>
      <div className={styles.actions}>
        <a className={styles.primary} href={pdfHref} download>Download the PDF</a>
        <a className={styles.secondary} href="#contents">Contents</a>
      </div>
      {notice && <div className={styles.notice}>{notice}</div>}
    </header>

    <div className={styles.layout}>
      <nav className={styles.toc} aria-labelledby="contents">
        <h2 id="contents" className={styles.tocTitle}>Contents</h2>
        {contents}
      </nav>
      <div className={styles.body}>
        {guide.sections.map(section => section.blocks.length === 0
          ? <h2 key={section.id} id={section.id} className={styles.divider}>{section.title}</h2>
          : <section key={section.id} aria-labelledby={section.id}
          className={section.city ? `${styles.section} ${styles.city}` : styles.section}>
          <h2 id={section.id}>{section.title}</h2>
          {section.blocks.map((block, index) => renderBlock(block, `${section.id}-${index}`))}
        </section>)}
        <footer className={styles.legal}>
          <p>© 2026 Travels Americas, operated by Travel Americas India Pvt. Ltd. Information checked on {updated}. Fares, routes and rules change, so check the
            official sources linked in this guide before you travel.</p>
          <p><a href={pdfHref} download>Download the PDF</a> to read offline. You&apos;re welcome to share it unchanged.</p>
        </footer>
      </div>
    </div>
  </article>;
}
