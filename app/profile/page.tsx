import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import NavigationHeader from "@/app/components/Header/NavigationHeader";
import Footer from "@/app/components/Header/Footer/footer";
import { getMemberSession } from "@/app/lib/auth";
import { memberSignInUrl } from "@/app/lib/member-access";
import { loadMemberHome, type MemberHome } from "@/app/lib/member-profile";
import { isItineraryCity } from "@/app/lib/itineraries";
import MemberHomeClient from "./MemberHomeClient";
import styles from "./profile.module.css";

// The member home: profile card (one section at a time), guides, member perks and account.
// Every email link and the account menu's "Profile" link come here.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your Member Home | Travels Americas",
  description: "Your Travels Americas guides, member perks and account.",
  robots: { index: false, follow: false },
};

/** The request's time, passed down so server and browser agree on which answers are out of date. */
function requestTime() { return Date.now(); }

export default async function ProfilePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const session = await getMemberSession(await headers()).catch(() => null);
  const user = session?.user as { id?: string; name?: string; email?: string; phone?: string | null } | undefined;
  if (!user?.id) redirect(memberSignInUrl("/profile"));

  // The member database can be down while sign-in still works (Upstash session fallback):
  // then the page shows the guides and perks from the session alone, without the profile card.
  let home: MemberHome | null = null;
  try { home = await loadMemberHome(user.id); } catch (err) { console.error("Member home load error:", err); }

  const { guide, link } = await searchParams;
  const expiredGuide = link === "expired" && typeof guide === "string" && isItineraryCity(guide) ? guide : null;

  return <div className={styles.page}>
    <NavigationHeader prefetch={false} memberReturnTo="/profile" />
    <main className={styles.main}>
      <MemberHomeClient
        home={home}
        fallback={{ name: user.name ?? "", email: user.email ?? "", phone: user.phone ?? null }}
        expiredGuide={expiredGuide}
        now={requestTime()}
      />
    </main>
    <Footer prefetch={false} />
  </div>;
}
