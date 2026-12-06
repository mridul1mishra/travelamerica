'use client';
import { useId, useState } from 'react';
import styles from './MemberGuideCard.module.css';
import { guideSourceFor } from '@/app/lib/guide-source';

// Signed-in members: the guide box as a single card with one button (no email field).
// Sends this page's guide to the account email via /api/guide-request.
export default function MemberGuideCard({
  source,
  email,
  city,
  headline,
  subheadline,
  highlights,
  buttonLabel = 'Email me the PDF',
}: {
  source: string;
  email: string;
  city: string;
  headline?: string;
  subheadline?: string;
  highlights?: string[];
  buttonLabel?: string;
}) {
  const headingId = useId();
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function send() {
    setStatus('sending');
    setMessage('');
    try {
      const res = await fetch('/api/guide-request', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source: guideSourceFor(source, city) }),
      });
      const data = await res.json().catch(() => ({})) as { message?: string };
      if (!res.ok) { setStatus('error'); setMessage(data.message || 'Something went wrong. Please try again.'); return; }
      setStatus('sent');
      if (typeof window !== 'undefined' && typeof (window as { gtag?: (...a: unknown[]) => void }).gtag === 'function') {
        (window as unknown as { gtag: (...a: unknown[]) => void }).gtag('event', 'guide_request', { method: 'member_button', source });
      }
    } catch {
      setStatus('error');
      setMessage('Network error. Please try again.');
    }
  }

  return (
    <div className={styles.wrapper}>
      <section className={styles.card} aria-labelledby={headingId}>
        <div className={styles.pdf} aria-hidden="true">
          <span className={styles.band} />
          <span className={styles.line} />
          <span className={`${styles.line} ${styles.short}`} />
          <span className={`${styles.line} ${styles.accentLine}`} />
          <span className={styles.line} />
          <span className={`${styles.line} ${styles.short}`} />
          <span className={styles.tag}>PDF</span>
        </div>

        <div className={styles.body}>
          <p className={styles.eyebrow}>Free printable</p>
          <p id={headingId} className={styles.headline}>{headline || `Your ${city} 3-day itinerary, ready to print`}</p>
          <p className={styles.sub}>
            {subheadline || 'Day-by-day plan, packing list, and budget breakdown in one PDF you can use offline.'}
          </p>

          {highlights && highlights.length > 0 && (
            <ul className={styles.chips}>
              {highlights.map((h) => <li key={h}>{h}</li>)}
            </ul>
          )}

          {status === 'sent' ? (
            <p role="status" className={styles.sent}>
              <span className={styles.check} aria-hidden="true">✓</span>
              <span>Sent to <b>{email}</b>. Check your inbox.</span>
            </p>
          ) : (
            <div className={styles.row}>
              <button type="button" className={styles.button} onClick={send} disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : buttonLabel}
              </button>
              <span className={styles.to}>to <b>{email}</b></span>
            </div>
          )}
          {status === 'error' && <p role="alert" className={styles.error}>{message}</p>}

          <p className={styles.note}>
            If you aren&apos;t already getting our {city} travel guide emails, this also signs you up for a few more.
            Unsubscribe anytime. <a href="/privacy">Privacy Policy</a>
          </p>
        </div>
      </section>
    </div>
  );
}
