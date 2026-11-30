import "server-only";
import { readFileSync } from "fs";
import path from "path";
import { parseGuide, type PlanningGuide } from "./planning-guide";

// The guide's single source is content/planning-guide/guide.txt (Markdown formatting in a .txt
// file, because .gitignore keeps .md files out of the repo; see brief.md in that folder).
// next.config.js includes the file in the server bundle for the two guide routes.
export const PLANNING_GUIDE_PDF = "/guides/travels-americas-planning-guide.pdf";
export const PLANNING_GUIDE_UPDATED = "November 30, 2026";

let cached: PlanningGuide | null = null;

export function loadPlanningGuide(): PlanningGuide {
  if (cached && process.env.NODE_ENV === "production") return cached;
  cached = parseGuide(readFileSync(path.join(process.cwd(), "content", "planning-guide", "guide.txt"), "utf8"));
  return cached;
}
