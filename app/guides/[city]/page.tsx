import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import NavigationHeader from "@/app/components/Header/NavigationHeader";
import Footer from "@/app/components/Header/Footer/footer";
import sharedStyles from "@/app/components/auth/MemberAuthForm.module.css";
import { getMemberSession } from "@/app/lib/auth";
import { memberRegisterUrl, memberSignInUrl } from "@/app/lib/member-access";
import { ITINERARIES, isItineraryCity } from "@/app/lib/itineraries";

// Where members get their 3-day itinerary PDF any time: signed in, a download button; signed out,
// a sign-in prompt. Expired or broken personal email links (/email/itinerary/[token]) land here.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your 3-Day Itinerary | Travels Americas",
  description: "Your free printable 3-day itinerary from Travels Americas.",
  robots: { index: false, follow: false },
};

export default async function ItineraryPage({ params, searchParams }: {
  params: Promise<{ city: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { city } = await params;
  if (!isItineraryCity(city)) notFound();
  const { link } = await searchParams;
  const itinerary = ITINERARIES[city];
  const here = `/guides/${city}`;
  const session = await getMemberSession(await headers()).catch(() => null);

  return <div className={sharedStyles.page}>
    <NavigationHeader prefetch={false} memberReturnTo={here} />
    <main className={sharedStyles.main}>
      <section className={sharedStyles.card} aria-labelledby="itinerary-heading">
        <p className={sharedStyles.eyebrow}>Your free guide</p>
        {session ? <>
          <h1 id="itinerary-heading">Your {itinerary.name} 3-day itinerary</h1>
          <p className={sharedStyles.intro}>
            A day-by-day plan with costs and directions, a packing list, a budget breakdown and solo safety notes.
          </p>
          {/* A plain link: the PDF is a file, not a page the router should prefetch. */}
          <a href={`${here}/pdf`} className={sharedStyles.primaryButton}>Download the PDF</a>
        </> : <>
          <h1 id="itinerary-heading">
            {link === "expired" ? "This link has expired" : link === "invalid" ? "This link isn't working" : `Your ${itinerary.name} 3-day itinerary`}
          </h1>
          <p className={sharedStyles.intro}>
            {link === "expired"
              ? "Personal itinerary links in our emails work for 30 days. Your itinerary is still here: sign in to download it any time."
              : link === "invalid"
                ? "The link may be incomplete. Sign in to download your itinerary."
                : "Sign in to download your free printable itinerary."}
          </p>
          <Link prefetch={false} href={memberSignInUrl(here)} className={sharedStyles.primaryButton}>
            Sign in to download
          </Link>
          <p className={sharedStyles.intro}>
            New here? <Link prefetch={false} href={memberRegisterUrl(here)}>Create a free account</Link> to get the guide.
          </p>
        </>}
      </section>
    </main>
    <Footer prefetch={false} />
  </div>;
}
