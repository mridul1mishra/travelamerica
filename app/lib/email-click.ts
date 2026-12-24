// Email-click tagging for the site's own analytics. Links to site pages in guide and drip emails
// carry ?ta=<signed token> (app/lib/email-link-token.ts: member ID + email ID). proxy.ts records an
// "email_click" for that member, sets a short-lived analytics cookie so the rest of that visit is
// tagged with their member ID even when they aren't signed in, and redirects to the clean URL so
// the tag isn't shared onwards. Analytics only: the cookie never signs anyone in.
import { createEmailLinkToken, readEmailLinkToken } from "./email-link-token";

export const EMAIL_CLICK_PARAM = "ta";
export const EMAIL_VISIT_COOKIE = "ta_eml";
/** How long after an email click the visit stays tagged with the member (2 hours). */
export const EMAIL_VISIT_SECONDS = 2 * 60 * 60;

const SITE = "https://www.travelsamericas.com";
const SITE_LINK = /^https:\/\/www\.travelsamericas\.com(\/[^?#]*)?(\?[^#]*)?(#.*)?$/;

/** Adds the member's signed click tag to a link to a site page. API routes, files and other sites are left as they are. */
export function tagEmailLink(url: string, memberId: string, emailId: string): string {
  const match = SITE_LINK.exec(url);
  if (!match) return url;
  const path = match[1] || "/";
  if (/^\/(api|_next|admin)(\/|$)/.test(path) || /\.[a-z0-9]{2,5}$/i.test(path)) return url;
  let token: string;
  try { token = createEmailLinkToken(memberId, emailId); } catch { return url; } // never break an email over analytics
  const query = match[2] && match[2].length > 1 ? `${match[2]}&` : "?";
  return `${SITE}${path}${query}${EMAIL_CLICK_PARAM}=${token}${match[3] ?? ""}`;
}

/** Tags every href to a site page in an email's HTML (images and the unsubscribe link are untouched). */
export function tagEmailLinks(html: string, memberId: string, emailId: string): string {
  return html.replace(/href="(https:\/\/www\.travelsamericas\.com[^"]*)"/g,
    (_, url: string) => `href="${tagEmailLink(url, memberId, emailId)}"`);
}

/** The member and email behind a click tag, or null if it's forged or malformed. Old (expired) links still count. */
export function emailClickClaims(token: string | null): { memberId: string; emailId: string } | null {
  if (!token) return null;
  try {
    const result = readEmailLinkToken(token);
    return result.status === "invalid" ? null : { memberId: result.claims.memberId, emailId: result.claims.emailId };
  } catch {
    return null;
  }
}
