import "server-only";
import { readFileSync } from "fs";
import { readFile } from "fs/promises";
import path from "path";
import { parseGuide, type PlanningGuide } from "./planning-guide";

// The guide's single source is content/planning-guide/guide.txt (Markdown formatting in a .txt
// file, because .gitignore keeps .md files out of the repo; see brief.md in that folder).
// next.config.js includes the file in the server bundle for the two guide routes.
// The PDF is not in public/ either: it lives in content/planning-guide and is served only through
//   /profile/guide/pdf         for signed-in members (signed-out visitors are sent to sign in)
//   /email/guide/[token]/pdf   from the welcome email's personal guide page, while its link is valid
export const PLANNING_GUIDE_PDF = "/profile/guide/pdf";

/** The PDF link on the personal email guide page (works while that page's token is valid). */
export function planningGuideEmailPdfPath(token: string): string {
  return `/email/guide/${token}/pdf`;
}

/** The planning guide PDF as a download: private, never cached by shared caches or indexed. */
export async function planningGuidePdfResponse(): Promise<Response> {
  const pdf = await readFile(path.join(process.cwd(), "content", "planning-guide", "travels-americas-planning-guide.pdf"));
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Travels-Americas-Planning-Guide.pdf"',
      "Cache-Control": "private, no-store, max-age=0",
      "X-Robots-Tag": "noindex, nofollow",
      "Referrer-Policy": "strict-origin",
    },
  });
}
export const PLANNING_GUIDE_UPDATED = "November 30, 2026";

let cached: PlanningGuide | null = null;

export function loadPlanningGuide(): PlanningGuide {
  if (cached && process.env.NODE_ENV === "production") return cached;
  cached = parseGuide(readFileSync(path.join(process.cwd(), "content", "planning-guide", "guide.txt"), "utf8"));
  return cached;
}
