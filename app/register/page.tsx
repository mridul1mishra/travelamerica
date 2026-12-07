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

  return <div className={styles.page}>
    <NavigationHeader prefetch={false} memberReturnTo={next} memberAction={action} />
    <main className={styles.main}>
      <section className={styles.card} aria-labelledby="register-heading">
        <p className={styles.eyebrow}>Travels Americas members</p>
        <h1 id="register-heading">Create account</h1>
        <p className={styles.intro}>
          {fromGuide ? "Create your free account and we'll email you the travel guide."
            : action === "rating" ? "Create your free account to view this hotel's Google rating and reviews."
            : action === "prices" ? "Create your free account to check this hotel's prices and availability."
              : memberReturnPurpose(next) ? `Create your free account to download ${memberReturnPurpose(next)}.`
                : next === "/profile" ? "Create your free account to get free guides, hotel ratings and prices."
                  : "Create your free account to view hotel ratings and check prices."}
        </p>
        <MemberAuthForm mode="register" returnTo={next} action={action} initialEmail={initialEmail} />
      </section>
    </main>
    <Footer prefetch={false} />
  </div>;
}
