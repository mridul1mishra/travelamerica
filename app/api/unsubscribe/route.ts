import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';
import { confirmPage, emailFromToken, unsubscribePage } from '@/app/lib/unsubscribe-page';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 1,
});

const HTML = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
const INVALID = () => new NextResponse(unsubscribePage('This link isn\u2019t working',
  'It may be incomplete or very old. You can turn guide emails off in your member home, or reply to any of our emails and we\u2019ll remove you.', true),
  { status: 400, headers: HTML });

async function unsubscribe(email: string): Promise<void> {
  const client = await pool.connect();
  try {
    const address = email.toLowerCase().trim();
    // Members (guide and nurturing emails) and the old newsletter list (archived; it only received the
    // one-time policy notice from scripts/send-policy-notice.mjs).
    await client.query(`UPDATE member_user SET unsubscribed_at = NOW(), updated_at = NOW() WHERE email = $1 AND unsubscribed_at IS NULL`, [address]);
    await client.query(`UPDATE subscribers SET unsubscribed_at = NOW() WHERE lower(email) = $1 AND unsubscribed_at IS NULL`, [address]);
  } finally {
    client.release();
  }
}

// GET (the link in the email): a page that unsubscribes once it is open in a browser. Mail security
// scanners (Outlook Safe Links, company filters) fetch every link in an email; doing it on GET would
// unsubscribe members who never clicked. The page posts back at once; without JavaScript it shows a button.
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token');
  const email = emailFromToken(token);
  if (!email || !token) return INVALID();
  return new NextResponse(confirmPage(email, token), { status: 200, headers: HTML });
}

// POST: the page above, or a mail app's one-click Unsubscribe button (RFC 8058: body
// "List-Unsubscribe=One-Click", token in the URL). Both unsubscribe straight away.
export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null);
  const token = req.nextUrl.searchParams.get('token') ?? (typeof form?.get('token') === 'string' ? String(form?.get('token')) : null);
  const email = emailFromToken(token);
  const oneClick = form?.get('List-Unsubscribe') === 'One-Click';
  if (!email) return oneClick ? new NextResponse('Invalid link', { status: 400 }) : INVALID();
  if (!process.env.DATABASE_URL) {
    return new NextResponse(unsubscribePage('Something went wrong', 'Please try again later, or reply to any of our emails and we\u2019ll remove you.'), { status: 500, headers: HTML });
  }
  await unsubscribe(email);
  if (oneClick) return new NextResponse('Unsubscribed', { status: 200, headers: { 'Cache-Control': 'no-store' } });
  return new NextResponse(unsubscribePage('You\u2019re unsubscribed',
    `${email} won\u2019t get any more travel guides or tips from Travels Americas. Sign-in codes and account messages still arrive when you use the site.`, true),
    { status: 200, headers: HTML });
}

