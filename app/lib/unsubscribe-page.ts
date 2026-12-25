import { verifyUnsubscribeToken } from "./unsubscribeToken";

// Pages and token checks for /api/unsubscribe (kept here so they can be tested without Next.js).

export function emailFromToken(token: string | null): string | null {
  if (!token) return null;
  try {
    let email = verifyUnsubscribeToken(token);
    // Keep links from emails already sent working during the migration to signed tokens.
    if (!email && process.env.ALLOW_LEGACY_UNSUBSCRIBE_TOKENS === 'true') {
      const legacyEmail = Buffer.from(token, 'base64').toString('utf8').toLowerCase().trim();
      email = legacyEmail.includes('@') && legacyEmail.length <= 320 ? legacyEmail : null;
    }
    return email;
  } catch {
    return null;
  }
}

export function confirmPage(email: string, token: string): string {
  const action = `/api/unsubscribe?token=${encodeURIComponent(token)}`;
  return unsubscribePage('Unsubscribing\u2026', `Removing ${email} from Travels Americas guide emails.`, false,
    `<form id="u" method="post" action="${escapeHtml(action)}"><input type="hidden" name="token" value="${escapeHtml(token)}"/>` +
    `<noscript><button type="submit">Unsubscribe</button></noscript></form><script>document.getElementById('u').submit()</script>`);
}

export function unsubscribePage(title: string, message: string, showBackOn = false, extra = ''): string {
  const safeTitle = escapeHtml(title);
  const safeMessage = escapeHtml(message);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>${safeTitle} — Travels Americas</title>
  <style>
    body{font-family:sans-serif;display:flex;align-items:center;justify-content:center;
         min-height:100vh;margin:0;background:#f9fafb;color:#111827}
    .card{background:#fff;border-radius:12px;padding:40px;max-width:440px;text-align:center;
          box-shadow:0 1px 3px rgba(0,0,0,.1)}
    h1{font-size:22px;margin:0 0 12px}
    p{color:#6b7280;margin:0 0 24px;line-height:1.6}
    a{color:#2563eb;text-decoration:none;font-weight:600}
    .small{font-size:14px}
    button{font:inherit;font-weight:700;padding:10px 18px;border:0;border-radius:8px;background:#172033;color:#fff;cursor:pointer;margin:0 0 20px}
  </style>
</head>
<body>
  <div class="card">
    <h1>${safeTitle}</h1>
    <p>${safeMessage}</p>
    ${extra}
    ${showBackOn ? '<p class="small">Changed your mind? Turn guide emails back on in <a href="https://www.travelsamericas.com/profile">your member home</a>.</p>' : ''}
    <a href="https://www.travelsamericas.com">← Back to TravelsAmericas.com</a>
  </div>
</body>
</html>`;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;',
  })[character] ?? character);
}
