import { LABEL_MAX_LENGTH, LABEL_PAGE_ENABLED, readSavedLabel, writeSavedLabel } from "@/app/lib/saved-label";

// GET: the saved label. POST { text }: save it. No sign-in needed.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });

const notFound = () => new Response("Not Found", { status: 404 }); // switch: app/lib/saved-label.ts

export async function GET() {
  if (!LABEL_PAGE_ENABLED) return notFound();
  return reply({ label: await readSavedLabel() });
}

export async function POST(request: Request) {
  if (!LABEL_PAGE_ENABLED) return notFound();
  if (request.headers.get("origin") !== new URL(request.url).origin) return reply({ message: "Untrusted origin." }, 403);
  const body = await request.json().catch(() => null) as { text?: unknown } | null;
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  // Line breaks and tabs are allowed; other control characters are not.
  if (!text || text.length > LABEL_MAX_LENGTH || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(text)) {
    return reply({ message: `Enter 1 to ${LABEL_MAX_LENGTH.toLocaleString("en-US")} characters.` }, 400);
  }
  try {
    await writeSavedLabel(text);
    return reply({ label: text });
  } catch {
    console.error("[label] SAVE_FAILED");
    return reply({ message: "Couldn't save right now. Please try again." }, 503);
  }
}
