import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getMemberSession } from "@/app/lib/auth";
import NavigationHeader from "@/app/components/Header/NavigationHeader";
import Footer from "@/app/components/Header/Footer/footer";
import Link from "next/link";
import { memberRegisterUrl, memberReturnPurpose, safeMemberReturnTo } from "@/app/lib/member-access";
import { registerOfferFor } from "@/app/lib/register-offer";
import local from "./signin.module.css";
import MemberAuthForm from "@/app/components/auth/MemberAuthForm";
import styles from "@/app/components/auth/MemberAuthForm.module.css";

export const metadata: Metadata = {
  title: "Sign In | Travels Americas",
  description: "Sign in to your free Travels Americas account.",
  robots: { index: false, follow: false },
};

export default async function SignInPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = safeMemberReturnTo(typeof params.next === "string" ? params.next : undefined);
  const action = params.action === "rating" || params.action === "prices" ? params.action : undefined;
  // Say what they're signing in for: the guide they came from, or hotel ratings and prices.
  const purpose = memberReturnPurpose(next);
  // Already signed in: go straight where they were heading (or the member home).
  if (await getMemberSession(await headers()).catch(() => null)) {
    redirect(typeof params.next === "string" && safeMemberReturnTo(params.next) === params.next ? params.next : "/profile");
  }
  // Signing in to open a guide (e.g. after an expired email link): show which one.
  const offer = registerOfferFor({ next: typeof params.next === "string" ? params.next : undefined });
  const guide = offer.requested ? offer : null;
  const short = guide ? (guide.kind === "checklist" ? "checklist" : "itinerary") : "";
  const newcomerGets = guide ? `the ${guide.guide.title}, plus hotel ratings and live prices`
    : action ? "hotel ratings and live prices on every hotel we list, plus free 3-day itineraries"
      : "free 3-day itineraries and safety checklists, plus hotel ratings and live prices";

  return <div className={styles.page}>
    <NavigationHeader prefetch={false} memberReturnTo={next} memberAction={action} />
    <main className={`${styles.main} ${local.main}`}>
      <div className={local.stack}>
        <section className={styles.card} aria-labelledby="signin-heading">
          <p className={styles.eyebrow}>Travels Americas members</p>
          <h1 id="signin-heading">{guide ? `Sign in to open your ${guide.cityName === "New York City" ? "NYC" : guide.cityName} ${short}` : "Sign in"}</h1>
          {guide ? <div className={local.guide}>
            {/* eslint-disable-next-line @next/next/no-img-element -- small static preview, sized in CSS */}
            <img className={local.preview} src={guide.preview} width={52} height={74} alt="" />
            <p><b>{guide.guide.title}</b><span>Free PDF · {guide.guide.meta.replace(/^PDF · /, "")} · opens as soon as you sign in</span></p>
          </div> : <p className={styles.intro}>
            {action === "rating" ? "Sign in to view this hotel's Google rating and reviews."
              : action === "prices" ? "Sign in to check this hotel's prices and availability."
                : purpose ? `Welcome back. Sign in to download ${purpose}.`
                  : next === "/profile" ? "Welcome back. Sign in to see your guides, hotel ratings and prices."
                    : "Welcome back. Sign in to view hotel ratings and check prices."}
          </p>}
          <MemberAuthForm key={params.verified === "1" ? "verified" : "signin"} mode="signin" returnTo={next} action={action}
            verified={params.verified === "1"} hideRegisterLink />
        </section>
        <aside className={local.newcomer} aria-labelledby="newcomer-heading">
          <div>
            <h2 id="newcomer-heading">New to Travels Americas?</h2>
            <p>Create a free account in about a minute to get {newcomerGets}.</p>
          </div>
          <Link prefetch={false} href={memberRegisterUrl(next, action)} className={local.registerButton}>Create free account</Link>
        </aside>
      </div>
    </main>
    <Footer prefetch={false} />
  </div>;
}
