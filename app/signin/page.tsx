import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getMemberSession } from "@/app/lib/auth";
import NavigationHeader from "@/app/components/Header/NavigationHeader";
import Footer from "@/app/components/Header/Footer/footer";
import { memberReturnPurpose, safeMemberReturnTo } from "@/app/lib/member-access";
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
  return <div className={styles.page}>
    <NavigationHeader prefetch={false} memberReturnTo={next} memberAction={action} />
    <main className={styles.main}>
      <section className={styles.card} aria-labelledby="signin-heading">
        <p className={styles.eyebrow}>Travels Americas members</p>
        <h1 id="signin-heading">Sign in</h1>
        <p className={styles.intro}>
          {action === "rating" ? "Sign in to view this hotel's Google rating and reviews."
            : action === "prices" ? "Sign in to check this hotel's prices and availability."
              : purpose ? `Welcome back. Sign in to download ${purpose}.`
                : next === "/profile" ? "Welcome back. Sign in to see your guides, hotel ratings and prices."
                  : "Welcome back. Sign in to view hotel ratings and check prices."}
        </p>
        <MemberAuthForm key={params.verified === "1" ? "verified" : "signin"} mode="signin" returnTo={next} action={action} verified={params.verified === "1"} />
      </section>
    </main>
    <Footer prefetch={false} />
  </div>;
}
