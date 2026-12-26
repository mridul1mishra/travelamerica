import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { isAdmin } from "@/app/lib/admin";
import { loadJourney } from "@/app/lib/nurture/journey-data";
import { JOURNEY_STAGES, type JourneyStage } from "@/app/lib/nurture/journey";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Member journey", robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ stage?: string }> };

const CITY: Record<string, string> = { nyc: "New York", la: "Los Angeles", orlando: "Orlando", lasvegas: "Las Vegas" };
const STAGE_NOTE: Record<JourneyStage, string> = {
  "Dreaming": "No city shown yet",
  "Choosing": "Picked or clicked a city, no dates",
  "Planning": "Trip over 30 days away, or engaged with a city (score 10+)",
  "Booking": "Trip 7 to 30 days away, or 2+ hotel or ticket clicks in 30 days",
  "Leaving soon": "Trip in under 7 days",
  "On trip": "Within their trip dates",
  "Back home": "Trip ended in the last 60 days",
  "Cooling off": "No clicks for 6 months",
};
const fmt = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");

export default async function JourneyPage({ searchParams }: Props) {
  if (!(await isAdmin(await headers()))) notFound();
  const { stage: stageParam } = await searchParams;
  const filter = JOURNEY_STAGES.find((s) => s === stageParam) ?? null;
  const { rows, unsubscribed, clicksAvailable } = await loadJourney();
  const shown = (filter ? rows.filter((r) => r.stage === filter) : rows).slice(0, 300);
  const byStage = JOURNEY_STAGES.map((s) => {
    const group = rows.filter((r) => r.stage === s);
    return { stage: s, count: group.length, avg: group.length ? Math.round(group.reduce((n, r) => n + r.score, 0) / group.length) : 0 };
  });
  const byCity = Object.entries(rows.reduce<Record<string, number>>((acc, r) => {
    const k = r.leadCity ? CITY[r.leadCity] ?? r.leadCity : "Not known"; acc[k] = (acc[k] ?? 0) + 1; return acc;
  }, {})).sort((a, b) => b[1] - a[1]);
  const cell = { padding: "6px 10px", borderBottom: "1px solid #ddd", textAlign: "left" as const, verticalAlign: "top" as const };

  return <main style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px", fontFamily: "system-ui, sans-serif" }}>
    <h1>Member journey</h1>
    <p style={{ color: "#555" }}>{rows.length} members on the email list ({unsubscribed} unsubscribed, not shown).
      Scores and stages are worked out now from profile answers, trip dates and email clicks (app/lib/nurture/journey.ts).</p>
    {!clicksAvailable && <p style={{ color: "#842029" }}>Email clicks couldn&apos;t be read, so scores and stages below ignore clicks.</p>}

    <h2 style={{ fontSize: 18 }}>By stage</h2>
    <table style={{ borderCollapse: "collapse", marginBottom: 24 }}>
      <thead><tr><th style={cell}>Stage</th><th style={cell}>Members</th><th style={cell}>Share</th><th style={cell}>Average score</th><th style={cell}>Rule</th></tr></thead>
      <tbody>{byStage.map((s) => <tr key={s.stage}>
        <td style={cell}><a href={`/admin/journey?stage=${encodeURIComponent(s.stage)}`}>{s.stage}</a></td>
        <td style={cell}>{s.count}</td>
        <td style={cell}>{rows.length ? `${Math.round((100 * s.count) / rows.length)}%` : "0%"}</td>
        <td style={cell}>{s.avg}</td>
        <td style={{ ...cell, color: "#555" }}>{STAGE_NOTE[s.stage]}</td>
      </tr>)}</tbody>
    </table>

    <h2 style={{ fontSize: 18 }}>By lead city</h2>
    <p>{byCity.map(([c, n]) => `${c}: ${n}`).join(" · ") || "No members yet."}</p>

    <h2 style={{ fontSize: 18 }}>{filter ? `${filter} members` : "Members"} (highest score first{shown.length === 300 ? ", first 300" : ""})</h2>
    {filter && <p><a href="/admin/journey">← All stages</a></p>}
    <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 14 }}>
      <thead><tr>{["Email", "Stage", "Score", "Lead city", "Clicks (90 days)", "Last click", "Trip", "Joined"].map((h) => <th key={h} style={cell}>{h}</th>)}</tr></thead>
      <tbody>{shown.map((r) => <tr key={r.id}>
        <td style={cell}>{r.email}</td><td style={cell}>{r.stage}</td><td style={cell}>{r.score}</td>
        <td style={cell}>{r.leadCity ? CITY[r.leadCity] ?? r.leadCity : ""}</td><td style={cell}>{r.clicks90}</td>
        <td style={cell}>{fmt(r.lastClick)}</td>
        <td style={cell}>{r.tripStart ? `${fmt(r.tripStart)}${r.tripEnd ? ` to ${fmt(r.tripEnd)}` : ""}` : ""}</td>
        <td style={cell}>{fmt(r.joinedAt)}</td>
      </tr>)}</tbody>
    </table>
  </main>;
}
