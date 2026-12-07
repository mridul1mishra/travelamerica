import { readFile } from "fs/promises";
import path from "path";
import { memberSignInUrl } from "./member-access";
import { createEmailLinkToken } from "./email-link-token";
import type { ChecklistCity } from "./guide-source";

// The printable safety checklist PDFs. Like the itineraries, they are not in public/:
// they are served only through
//   /email/checklist/[token]  the personal link in the welcome email, valid for 30 days without signing in
//   /guides/checklists/[city]  for signed-in members, any time
// (see the "Safety checklists" entries in member-guides.ts). Signed-out visitors are sent to sign in
// and come back to the same link. The files live in content/checklists (see outputFileTracingIncludes in next.config.js).

export type { ChecklistCity } from "./guide-source";

type Checklist = { city: ChecklistCity; name: string; file: string; downloadName: string; emailId: string };

export const CHECKLISTS: Record<ChecklistCity, Checklist> = {
  nyc: { city: "nyc", name: "NYC", file: "nyc-safety-checklist.pdf", downloadName: "Travels-Americas-NYC-Safety-Checklist.pdf", emailId: "chk-nyc" },
  la: { city: "la", name: "LA", file: "la-safety-checklist.pdf", downloadName: "Travels-Americas-LA-Safety-Checklist.pdf", emailId: "chk-la" },
};

/** The checklist a personal link is for (its email ID), or null if the token is for something else. */
export function checklistForEmailId(emailId: string): ChecklistCity | null {
  return (Object.values(CHECKLISTS).find((c) => c.emailId === emailId)?.city) ?? null;
}

/** Path of a member's personal checklist link (valid for 30 days), e.g. /email/checklist/abc.chk-la.fs4.sig */
export function checklistLinkPath(memberId: string, city: ChecklistCity, options?: Parameters<typeof createEmailLinkToken>[2]): string {
  return `/email/checklist/${createEmailLinkToken(memberId, CHECKLISTS[city].emailId, options)}`;
}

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
