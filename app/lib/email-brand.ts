// Branding shared by member emails: the Travels Americas logo (linked to the home page) above a red rule,
// matching the site header. The logo is a flat PNG on white (public/email/travels-americas-logo.png,
// 660x155, 3x its 220px display width so it stays sharp on phones; made from
// public/Travels-Americas-logo-horizontal-v3.png with the empty margin trimmed) because many email apps don't show SVG or WebP, and some show
// transparent PNGs on dark backgrounds. scripts/send-test-emails.mjs draws the same header for drafts.
export const EMAIL_LOGO_URL = "https://www.travelsamericas.com/email/travels-americas-logo.png";

export function emailHeader(logoUrl = EMAIL_LOGO_URL): string {
  return `<a href="https://www.travelsamericas.com/" style="display:block;text-decoration:none">` +
    `<img src="${logoUrl}" alt="Travels Americas" width="220" height="52" style="display:block;width:220px;max-width:60%;height:auto;border:0"/></a>` +
    `<hr style="border:none;border-top:2px solid #b22234;margin:16px 0 24px"/>`;
}
