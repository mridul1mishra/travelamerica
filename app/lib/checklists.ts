import { readFile } from "fs/promises";
import path from "path";
import { memberSignInUrl } from "./member-access";

// The printable safety checklist PDFs. Like the itineraries, they are not in public/:
// they are served only to signed-in members through /guides/checklists/[city]
// (see the "Safety checklists" entries in member-guides.ts). Signed-out visitors are sent to sign in
// and come back to the same link. The files live in content/checklists (see outputFileTracingIncludes in next.config.js).

export type ChecklistCity = "nyc" | "la";

type Checklist = { city: ChecklistCity; file: string; downloadName: string };

export const CHECKLISTS: Record<ChecklistCity, Checklist> = {
  nyc: { city: "nyc", file: "nyc-safety-checklist.pdf", downloadName: "Travels-Americas-NYC-Safety-Checklist.pdf" },
  la: { city: "la", file: "la-safety-checklist.pdf", downloadName: "Travels-Americas-LA-Safety-Checklist.pdf" },
};

export function isChecklistCity(value: string): value is ChecklistCity {
  return value === "nyc" || value === "la";
}

/** The members-only link to a checklist PDF. */
export function checklistPath(city: ChecklistCity): string {
  return `/guides/checklists/${city}`;
}

/** Where a signed-out visitor goes: sign in, then back to the checklist. */
export function checklistSignInUrl(city: ChecklistCity): string {
  return memberSignInUrl(checklistPath(city));
}

/** The PDF as a download response: private, never cached by shared caches or indexed. */
export async function checklistPdfResponse(city: ChecklistCity): Promise<Response> {
  const checklist = CHECKLISTS[city];
  const pdf = await readFile(path.join(process.cwd(), "content", "checklists", checklist.file));
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${checklist.downloadName}"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Robots-Tag": "noindex, nofollow",
      "Referrer-Policy": "strict-origin",
    },
  });
}
