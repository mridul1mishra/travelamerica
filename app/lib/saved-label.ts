import "server-only";
import { fallbackAvailable, upstash } from "./auth-fallback";

// The label saved from /label, stored in Upstash (one value shared by every visitor).
const KEY = "site:saved-label";

// On/off switch for the /label page and /api/label. While the line below is commented out,
// both return "Not Found". Uncomment it to turn the page back on.
const labelPageSwitch: { enabled?: boolean } = {
  // enabled: true,
};
export const LABEL_PAGE_ENABLED = labelPageSwitch.enabled === true;
export const LABEL_MAX_LENGTH = 750_000; // about 100,000+ words (under 1 MB; Upstash allows 10 MB per request)

export async function readSavedLabel(): Promise<string> {
  if (!fallbackAvailable()) return "";
  try {
    const [value] = await upstash([["GET", KEY]]);
    return typeof value === "string" ? value : "";
  } catch {
    return "";
  }
}

export async function writeSavedLabel(text: string): Promise<void> {
  await upstash([["SET", KEY, text]]);
}
