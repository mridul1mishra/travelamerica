import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import NavigationHeader from "@/app/components/Header/NavigationHeader";
import Footer from "@/app/components/Header/Footer/footer";
import PlanningGuideArticle from "@/app/components/PlanningGuide/PlanningGuideArticle";
import styles from "@/app/components/PlanningGuide/PlanningGuide.module.css";
import sharedStyles from "@/app/components/auth/MemberAuthForm.module.css";
import { readEmailLinkToken, type EmailLinkResult } from "@/app/lib/email-link-token";
import { getMemberSession } from "@/app/lib/auth";
import { memberRegisterUrl, memberSignInUrl } from "@/app/lib/member-access";
import { loadPlanningGuide, planningGuideEmailPdfPath, PLANNING_GUIDE_UPDATED } from "@/app/lib/planning-guide-content";

// The personal guide link in the welcome email (O0 in content/emails/nurturing/onboarding.md).
// A valid token shows the guide without signing in. Once the token expires the guide lives at
// /profile/guide, behind sign-in. The token is part of the path, so: no indexing, and the
// referrer is cut to the origin so the token never leaves this page in a Referer header.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your Planning Guide | Travels Americas",
  description: "Your free Travels Americas planning guide for New York City, Los Angeles, Orlando and Las Vegas.",
  robots: { index: false, follow: false },
  referrer: "strict-origin",
};

function readToken(token: string): EmailLinkResult {
  try {
    return readEmailLinkToken(token);
  } catch (error) {
    console.error("Planning guide link check failed", error instanceof Error ? error.message : error);
    return { status: "invalid" };
  }
}

export default async function EmailGuidePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const result = readToken(token);

  if (result.status === "valid") {
    return <div className={styles.page}>
      <NavigationHeader prefetch={false} memberReturnTo="/profile/guide" />
      <main className={styles.main}>
        <PlanningGuideArticle guide={loadPlanningGuide()} pdfHref={planningGuideEmailPdfPath(token)} updated={PLANNING_GUIDE_UPDATED}
          notice={<p>This is your personal link. You can also find this guide in your profile whenever you&apos;re signed in.</p>} />
      </main>
      <Footer prefetch={false} />
    </div>;
  }

  // Expired or broken link: members who are already signed in go straight to their copy.
  const session = await getMemberSession(await headers()).catch(() => null);
  if (session) redirect("/profile/guide");

  const expired = result.status === "expired";
  return <div className={sharedStyles.page}>
    <NavigationHeader prefetch={false} memberReturnTo="/profile/guide" />
    <main className={sharedStyles.main}>
      <section className={sharedStyles.card} aria-labelledby="guide-link-heading">
        <p className={sharedStyles.eyebrow}>Your planning guide</p>
        <h1 id="guide-link-heading">{expired ? "This link has expired" : "This link isn't working"}</h1>
        <p className={sharedStyles.intro}>
          {expired
            ? "Personal guide links in our emails work for 30 days. Your guide is still here: sign in and you'll find it in your profile, always up to date."
            : "The link may be incomplete. Sign in and you'll find your planning guide in your profile."}
        </p>
        <Link prefetch={false} href={memberSignInUrl("/profile/guide")} className={sharedStyles.primaryButton}>
          Sign in to open your guide
        </Link>
        <p className={sharedStyles.intro}>
          New here? <Link prefetch={false} href={memberRegisterUrl("/profile/guide")}>Create a free account</Link> to get the guide.
        </p>
      </section>
    </main>
    <Footer prefetch={false} />
  </div>;
}
