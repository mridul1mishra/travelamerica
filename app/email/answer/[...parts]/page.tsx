import type { Metadata } from "next";
import Link from "next/link";
import NavigationHeader from "@/app/components/Header/NavigationHeader";
import Footer from "@/app/components/Header/Footer/footer";
import styles from "@/app/components/auth/MemberAuthForm.module.css";
import { readEmailLinkToken } from "@/app/lib/email-link-token";
import { EMAIL_ANSWERS, cityForEmailId } from "@/app/lib/nurture/answers";
import { loadMemberHome } from "@/app/lib/member-profile";
import AnswerSaver from "./AnswerSaver";

// One-click answers from nurturing emails: /email/answer/<question>/<token>/<choice>, and the trip dates
// form at /email/answer/dates/<token> (".../not-decided" for "Not decided yet"). The page saves the answer
// once it opens in a browser (AnswerSaver), so link scanners that only fetch the page save nothing.
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Thanks | Travels Americas",
  robots: { index: false, follow: false },
  referrer: "strict-origin",
};

const CITY_HOME: Record<string, [string, string]> = {
  nyc: ["/destination/nyc", "New York"], la: ["/destination/la", "Los Angeles"],
  orlando: ["/destination/orlando", "Orlando"], lasvegas: ["/destination/lasvegas", "Las Vegas"],
};

export default async function EmailAnswerPage({ params }: { params: Promise<{ parts: string[] }> }) {
  const [question = "", token = "", choice = ""] = (await params).parts ?? [];
  const read = readEmailLinkToken(token);
  const valid = read.status !== "invalid";
  // O1/O2 have no city in their ID: use the member's city for the "back to" link.
  const memberCity = valid && !/^[A-Z]+-\d$/.test(read.claims.emailId)
    ? (await loadMemberHome(read.claims.memberId).catch(() => null))?.requestedCity : null;
  const city = valid ? cityForEmailId(read.claims.emailId, memberCity) : "nyc";
  const [cityPath, cityName] = CITY_HOME[city];
  const spec = EMAIL_ANSWERS[question];
  const picked = spec?.choices[choice];
  const known = valid && (question === "dates" ? choice === "" || choice === "not-decided" : Boolean(picked));

  return <div className={styles.page}>
    <NavigationHeader prefetch={false} memberReturnTo="/profile" />
    <main className={styles.main}>
      <section className={styles.card} aria-labelledby="answer-heading">
        <p className={styles.eyebrow}>Travels Americas</p>
        {!known ? <>
          <h1 id="answer-heading">This link isn&apos;t working</h1>
          <p className={styles.intro}>It may be incomplete. You can answer the same questions in your member home.</p>
          <Link prefetch={false} href="/profile" className={styles.primaryButton}>Go to your member home</Link>
        </> : question === "dates" && choice === "not-decided" ? <>
          <h1 id="answer-heading">No problem</h1>
          <p className={styles.intro}>Whenever you know your dates, add them in your member home and we&apos;ll time our tips to your trip.</p>
          <Link prefetch={false} href={cityPath} className={styles.primaryButton}>Keep planning {cityName}</Link>
        </> : <AnswerSaver token={token} question={question} choice={choice}
          label={question === "dates" ? "" : `${spec.title}: ${picked!.label}`} cityPath={cityPath} cityName={cityName} />}
      </section>
    </main>
    <Footer prefetch={false} />
  </div>;
}
