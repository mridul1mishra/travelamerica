import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import NavigationHeader from "@/app/components/Header/NavigationHeader";
import Footer from "@/app/components/Header/Footer/footer";
import PlanningGuideArticle from "@/app/components/PlanningGuide/PlanningGuideArticle";
import styles from "@/app/components/PlanningGuide/PlanningGuide.module.css";
import { getMemberSession } from "@/app/lib/auth";
import { memberSignInUrl } from "@/app/lib/member-access";
import { loadPlanningGuide, PLANNING_GUIDE_PDF, PLANNING_GUIDE_UPDATED } from "@/app/lib/planning-guide-content";

// The planning guide for signed-in members (the welcome email's personal link expires after 30 days).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your Planning Guide | Travels Americas",
  description: "Your free Travels Americas planning guide for New York City, Los Angeles, Orlando and Las Vegas.",
  robots: { index: false, follow: false },
};

export default async function ProfileGuidePage() {
  const session = await getMemberSession(await headers()).catch(() => null);
  if (!session) redirect(memberSignInUrl("/profile/guide"));

  return <div className={styles.page}>
    <NavigationHeader prefetch={false} memberReturnTo="/profile/guide" />
    <main className={styles.main}>
      <PlanningGuideArticle guide={loadPlanningGuide()} pdfHref={PLANNING_GUIDE_PDF} updated={PLANNING_GUIDE_UPDATED} />
    </main>
    <Footer prefetch={false} />
  </div>;
}
