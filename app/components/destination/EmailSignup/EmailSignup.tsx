'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './EmailSignup.module.css';
import { useMember } from '@/app/components/auth/MemberProvider';
import MemberGuideCard from './MemberGuideCard';
import { trackEvent } from '@/app/lib/track';
import { getsFollowUpEmails, guideSourceFor } from '@/app/lib/guide-source';

// Sign-ups happen on /register (the one signup form). The box passes on the email and the page
// it was on, so the form is pre-filled and the guide matches what the visitor was reading.
function registerLink(email: string, source: string): string {
  const params = new URLSearchParams({ email: email.trim(), source, next: window.location.pathname });
  return `/register?${params}`;
}


declare global {
  interface Window {
    gtag?: (
      command: 'event',
      eventName: string,
      params?: Record<string, unknown>
    ) => void;
    turnstile?: {
      render: (element: HTMLElement, options: Record<string, unknown>) => string;
      remove: (widgetId: string) => void;
    };
  }
}

interface EmailSignupProps {
  source?: string;
  city?: string;
  headline?: string;
  subheadline?: string;
  buttonLabel?: string;
  offerName?: string;
  successMessage?: string;
}

export default function EmailSignup({
  source = 'unknown',
  city = 'NYC',
  headline,
  subheadline,
  buttonLabel,
  offerName,
  successMessage,
}: EmailSignupProps) {
  const { member, email: memberEmail } = useMember();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [hasStarted, setHasStarted] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const isMember = Boolean(member && memberEmail);
  // Only cities in FOLLOW_UP_CITIES (NYC, LA) get the follow-up series (getsFollowUpEmails); others get the welcome email only.
  const hasFollowUps = getsFollowUpEmails(guideSourceFor(source, city));

  // Funnel step 1 (site analytics): the offer was actually on screen, once per page view.
  useEffect(() => {
    const el = box.current;
    if (!el || isMember || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      trackEvent('prompt_shown', { prompt: 'guide-box', source, city });
      observer.disconnect();
    }, { threshold: 0.5 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [isMember, source, city]);


  function track(eventName: 'email_signup_start' | 'email_signup' | 'email_signup_error') {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', eventName, {
        method: 'drip_form',
        source,
        city,
        offer_name: offerName || headline || `${city} 3-day itinerary`,
      });
    }
  }

  function handleEmailChange(value: string) {
    setEmail(value);
    setStatus('idle');
    if (!hasStarted && value.length > 0) {
      setHasStarted(true);
      track('email_signup_start');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      setStatus('error');
      track('email_signup_error');
      return;
    }


    setStatus('loading');
    setErrorMsg('');

    track('email_signup');
    trackEvent('prompt_clicked', { prompt: 'guide-box', source, city });
    // Orlando boxes send an "orlando-" source so the Orlando guide is emailed (app/lib/guide-source.ts).
    window.location.assign(registerLink(email, guideSourceFor(source, city)));
  }

  if (status === 'success') {
    return (
      <div className={styles.wrapper}>
        <div className={styles.success}>
          <span className={styles.successIcon}>✓</span>
          <div>
            <p className={styles.successHeadline}>Check your inbox!</p>
            <p className={styles.successSub}>
              {successMessage || `Your free ${city} 3-day itinerary PDF is on its way.`}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (member && memberEmail) {
    return <MemberGuideCard source={source} email={memberEmail} city={city}
      headline={headline} subheadline={subheadline} />;
  }

  return (
    <div className={styles.wrapper} ref={box}>
      <div className={styles.card}>
        <div className={styles.pdfIcon} aria-hidden="true">📄</div>
        <div className={styles.copy}>
          <p className={styles.headline}>{headline || `Get your free ${city} 3-day itinerary`}</p>
          <p className={styles.sub}>
            {subheadline || 'Day-by-day plan, packing list, and budget breakdown. Free with a Travels Americas account.'}
          </p>
        </div>
                <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <input
            className={styles.input}
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => handleEmailChange(e.target.value)}
            aria-label="Email address"
            disabled={status === 'loading'}
            required
          />
          <button
            className={styles.button}
            type="submit"
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Sending...' : buttonLabel || 'Get it free'}
          </button>
        </form>
        {status === 'error' && <p className={styles.errorMsg}>{errorMsg}</p>}
        {!member && <p className={styles.disclaimer}>Next, create your free account. Once it&apos;s set up, we&apos;ll email you the {city} travel guide{hasFollowUps ? `, followed by a few more ${city} travel guide emails` : ""}. Unsubscribe anytime. See our <a href="/termsandcondition">Terms</a> and <a href="/privacy">Privacy Policy</a>.</p>}
      </div>
    </div>
  );
}
