import type { NextRequest } from "next/server";

/** Same-site requests only (the session cookie is also SameSite=Lax). */
export function isSameOrigin(req: NextRequest): boolean {
  return req.headers.get("origin") === new URL(req.url).origin;
}

export function clientIp(req: NextRequest): string | null {
  const ip = req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  return /^[0-9a-f.:]{3,45}$/i.test(ip) ? ip : null;
}
