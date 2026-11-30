import "server-only";

type NewMember = { name: string; email: string };

export async function notifyMemberRegistration(member: NewMember, fetcher: typeof fetch = fetch, env: NodeJS.ProcessEnv = process.env): Promise<void> {
  const apiKey = env.SMTP2GO_API_KEY?.trim();
  const fromEmail = env.SMTP2GO_FROM_EMAIL?.trim() || "hello@travelsamericas.com";
  const fromName = env.SMTP2GO_FROM_NAME?.trim() || "Travels Americas";
  try {
    if (!apiKey || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(fromEmail)
      || fromName.length > 128 || /[\r\n<>]/.test(fromName)) throw new Error("Mail unavailable");
    const response = await fetcher("https://api.smtp2go.com/v3/email/send", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(10000),
      headers: { "Content-Type": "application/json", "X-Smtp2go-Api-Key": apiKey },
      body: JSON.stringify({
        sender: `${fromName} <${fromEmail}>`,
        to: ["mridul1mishra@gmail.com"],
        subject: "New Travels Americas account created",
        text_body: `A new account was created on Travels Americas.\n\nName: ${member.name}\nEmail: ${member.email}\n\nEmail verification may still be pending.`,
      }),
    });
    const result = await response.json() as { data?: { succeeded?: number; failed?: number } };
    if (!response.ok || result.data?.succeeded !== 1 || result.data.failed !== 0) throw new Error("Mail unavailable");
  } catch {
    // Owner notifications must never block account creation or expose member data.
    console.error("[member-auth] REGISTRATION_NOTIFICATION_FAILED");
  }
}

type FailedRegistration = { name: string; email: string; phone: string | null; error: unknown };

/** Short error label for the owner: type, code and message with quoted values and addresses removed. */
function describeError(error: unknown): string {
  const err = error as { name?: string; code?: string; message?: string } | null;
  const message = (err?.message ?? String(error))
    .replace(/"[^"]*"|'[^']*'/g, "<v>").replace(/postgres(ql)?:\/\/\S+/g, "<url>").slice(0, 200);
  return [err?.name, err?.code, message].filter(Boolean).join(" ");
}

/**
 * Tells the owner when a verified registration couldn't be written to the member table
 * (see app/api/register/route.ts). The registration stays in Upstash for 30 minutes,
 * so the member can retry or the owner can follow up.
 */
export async function notifyRegistrationFailure(member: FailedRegistration, fetcher: typeof fetch = fetch,
  env: NodeJS.ProcessEnv = process.env): Promise<void> {
  const apiKey = env.SMTP2GO_API_KEY?.trim();
  const fromEmail = env.SMTP2GO_FROM_EMAIL?.trim() || "hello@travelsamericas.com";
  const fromName = env.SMTP2GO_FROM_NAME?.trim() || "Travels Americas";
  const when = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", dateStyle: "medium", timeStyle: "short" }).format(new Date());
  try {
    if (!apiKey || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(fromEmail)
      || fromName.length > 128 || /[\r\n<>]/.test(fromName)) throw new Error("Mail unavailable");
    const response = await fetcher("https://api.smtp2go.com/v3/email/send", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(10000),
      headers: { "Content-Type": "application/json", "X-Smtp2go-Api-Key": apiKey },
      body: JSON.stringify({
        sender: `${fromName} <${fromEmail}>`,
        to: ["info@travelsamericas.com"],
        subject: "Registration failed: verified member not saved",
        text_body: [
          "Someone verified their email on Travels Americas, but their account could not be saved to the member table.",
          "",
          `Name: ${member.name}`,
          `Email: ${member.email}`,
          `Phone: ${member.phone ?? "(none)"}`,
          `When: ${when} (New York time)`,
          `Error: ${describeError(member.error)}`,
          "",
          "Their registration is kept in Upstash for 30 minutes from when they clicked Create account, so they can try",
          "Verify and continue again. After that they will need to register again.",
          "Only one alert is sent per person per hour.",
        ].join("\n"),
      }),
    });
    const result = await response.json() as { data?: { succeeded?: number; failed?: number } };
    if (!response.ok || result.data?.succeeded !== 1 || result.data.failed !== 0) throw new Error("Mail unavailable");
  } catch {
    console.error("[member-registration] FAILURE_ALERT_NOT_SENT");
  }
}
