import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import NavigationHeader from "@/app/components/Header/NavigationHeader";
import Footer from "@/app/components/Header/Footer/footer";
import { memberReturnPurpose, memberSignInUrl, safeMemberReturnTo } from "@/app/lib/member-access";
import MemberAuthForm from "@/app/components/auth/MemberAuthForm";
import SignOutToRegister from "@/app/components/auth/SignOutToRegister";
import { getMemberSession } from "@/app/lib/auth";
import styles from "@/app/components/auth/MemberAuthForm.module.css";
import { registerOfferFor } from "@/app/lib/register-offer";
import local from "./register.module.css";

export const metadata: Metadata = {
  title: "Create Account | Travels Americas",
  description: "Create your free Travels Americas account for free guides, hotel ratings and prices.",
  robots: { index: false, follow: false },
};

export default async function RegisterPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = safeMemberReturnTo(typeof params.next === "string" ? params.next : undefined);
  const action = params.action === "rating" || params.action === "prices" ? params.action : undefined;
  if (params.mode === "signin") redirect(memberSignInUrl(next, action));
  // Coming from a guide signup box: pre-fill the email and say which guide they'll get.
  // (The guide itself is chosen from ?source= in app/lib/auth.ts.)
  const initialEmail = typeof params.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(params.email.trim())
    ? params.email.trim().slice(0, 254) : "";
  const fromGuide = typeof params.source === "string" && params.source.length > 0;

  // Already signed in: say so plainly instead of a registration form, and point to where they were going.
  const session = await getMemberSession(await headers()).catch(() => null);
  if (session?.user) {
    const cameFrom = typeof params.next === "string" && safeMemberReturnTo(params.next) === params.next && params.next !== "/profile" ? params.next : null;
    return <div className={styles.page}>
      <NavigationHeader prefetch={false} memberReturnTo={next} memberAction={action} />
      <main className={styles.main}>
        <section className={styles.card} aria-labelledby="register-heading">
          <p className={styles.eyebrow}>Travels Americas members</p>
          <h1 id="register-heading">You already have an account</h1>
          <p className={styles.intro}>
            You&apos;re signed in as <strong>{session.user.email}</strong>. Your guides, hotel ratings and prices are all unlocked.
          </p>
          {cameFrom ? <>
            <Link prefetch={false} href={cameFrom} className={styles.primaryButton}>
              {action === "rating" ? "See the hotel rating" : action === "prices" ? "Check hotel prices" : "Continue where you were"}
            </Link>
            <p className={styles.intro}><Link prefetch={false} href="/profile">Go to your member home</Link></p>
          </> : <>
            <Link prefetch={false} href="/profile" className={styles.primaryButton}>Go to your member home</Link>
            <p className={styles.intro}><Link prefetch={false} href="/destination/nyc/hotel">Browse hotels</Link></p>
          </>}
          <SignOutToRegister />
        </section>
      </main>
      <Footer prefetch={false} />
    </div>;
  }

  // Beside the form: the guide this signup gets (the one they clicked, or their city's itinerary).
  const offer = registerOfferFor(params);
  const guideName = offer.kind === "checklist" ? `${offer.cityName} safety checklist` : `${offer.cityName} 3-day itinerary`;
  const purpose = memberReturnPurpose(next);

  return <div className={styles.page}>
    <NavigationHeader prefetch={false} memberReturnTo={next} memberAction={action} />
    <main className={`${styles.main} ${local.main}`}>
      <div className={local.layout}>
        <aside className={`${local.panel} ${local.offer}`} aria-label={offer.requested ? "Your free guide" : "What members get"}>
          {offer.requested ? <>
            <p className={styles.eyebrow}>What you&apos;ll get</p>
            <div className={local.guideHead}>
              {/* eslint-disable-next-line @next/next/no-img-element -- small static preview, sized in CSS */}
              <img className={local.preview} src={offer.preview} width={120} height={offer.kind === "checklist" ? 155 : 170}
                alt={`First page of the ${guideName}`} />
              <div>
                <p className={local.badge}>Free PDF · {offer.guide.meta.replace(/^PDF · /, "")}</p>
                <h2 className={local.guideTitle}>{offer.guide.title}</h2>
                <p className={local.guideText}>{offer.guide.description}</p>
              </div>
            </div>
          </> : <>
            <p className={styles.eyebrow}>Free member account</p>
            <h2 className={local.guideTitle}>What members get</h2>
            <ul className={local.ticks}>
              <li><b>Google ratings and reviews</b> on every hotel we list in New York, Los Angeles, Orlando and Las Vegas</li>
              <li><b>Live hotel prices</b> for your dates</li>
              <li><b>Free printable 3-day itineraries</b> and safety checklists</li>
              <li><b>A trip planning guide</b> for all four cities</li>
            </ul>
          </>}
        </aside>

        <div className={`${local.panel} ${local.details}`}>
          {offer.requested ? <>
            <h3 className={local.subhead}>What&apos;s inside</h3>
            <ul className={local.ticks}>{offer.bullets.map(b => <li key={b}>{b}</li>)}</ul>
            <p className={local.delivery}>Emailed to you as soon as you confirm your email, and kept in your member home to open any time.</p>
          </> : <div className={local.bonus}>
            {/* eslint-disable-next-line @next/next/no-img-element -- small static preview, sized in CSS */}
            <img className={local.previewSmall} src={offer.preview} width={56} height={80} alt="" />
            <p>Plus your free <b>{guideName}</b>, emailed as soon as you confirm your email.</p>
          </div>}
        </div>

        <section className={`${styles.card} ${local.formCard}`} aria-labelledby="register-heading">
          <p className={styles.eyebrow}>{offer.requested ? "Free guide" : "Travels Americas members"}</p>
          <h1 id="register-heading">{offer.requested ? `Get your free ${guideName}` : "Create your free account"}</h1>
          <p className={styles.intro}>
            {offer.requested ? "Create a free account and we'll email it to you right away."
              : action === "rating" ? "Create your free account to view this hotel's Google rating and reviews."
              : action === "prices" ? "Create your free account to check this hotel's prices and availability."
                : purpose ? `Create your free account to download ${purpose}.`
                  : "Takes about a minute. No credit card."}
          </p>
          <MemberAuthForm mode="register" returnTo={next} action={action} initialEmail={initialEmail} />
        </section>

        <div className={`${local.panel} ${local.extras}`}>
          <h3 className={local.subhead}>How it works</h3>
          <ol className={local.steps}>
            <li><b>Create your account</b><span>Name, email and a password. Phone is optional.</span></li>
            <li><b>Confirm your email</b><span>Enter the 6-digit code we email you.</span></li>
            <li><b>Get your guide</b><span>It lands in your inbox and your member home.</span></li>
          </ol>
          <ul className={local.trust}>
            <li>Free, no credit card</li>
            <li>Unsubscribe from guide emails any time</li>
            <li>Delete your account yourself, any time</li>
          </ul>
        </div>
      </div>
    </main>
    <Footer prefetch={false} />
  </div>;
}
