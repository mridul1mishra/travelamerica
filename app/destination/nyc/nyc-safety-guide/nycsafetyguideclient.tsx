"use client";

import NycHotelPlansCTA from "@/app/components/hotels/NycHotelPlansCTA";
import NeighborhoodHotelLink from "@/app/components/hotels/NeighborhoodHotelLink";
import Image from "next/image";
import Link from "next/link";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import BookingCTA from "./components/BookingCTA/BookingCTA";
import EmailSignup from "@/app/components/destination/EmailSignup/EmailSignup";
import styles from "./nycsafetyguide.module.css";
import Byline from "@/app/components/Byline/Byline";

const safetyDefaults = [
  {
    title: "Stay where the city is awake",
    text: "Most visitor problems happen when a route gets quiet. Favor lit avenues, open businesses, staffed stations, and hotel-heavy blocks.",
  },
  {
    title: "Choose simple transit at night",
    text: "Use transit as part of your route plan, not as a separate worry. Late at night, keep the trip direct and switch to a cab or rideshare when the route feels thin.",
  },
  {
    title: "Treat safety as situational",
    text: "The same area can feel different at noon, after a show, or during a delayed train. Make the next safe move, not a perfect plan.",
  },
];

const guideRoutes = [
  {
    title: "Need overall NYC safety advice?",
    text: "Stay on this page for neighborhoods, hotel areas, walking alone, tourist scams, night decisions, and emergency resets.",
    href: "/destination/nyc/nyc-safety-guide",
    label: "NYC safety guide",
  },
  {
    title: "Need subway-specific safety tips?",
    text: "Use the subway guide for platforms, train cars, Help Points, late-night transfers, station examples, and route-specific advice.",
    href: "/destination/nyc/subway-safety-guide",
    label: "Subway safety guide",
  },
  {
    title: "Need after-dark planning?",
    text: "Use the night guide for walking routes, late dinners, Broadway returns, quiet blocks, and cab-versus-subway decisions.",
    href: "/destination/nyc/is-nyc-safe-at-night",
    label: "NYC night safety guide",
  },
  {
    title: "Need solo female guidance?",
    text: "Use the female solo guide for confidence, hotels, neighborhoods, unwanted attention, and first-time solo planning.",
    href: "/destination/nyc/nyc-female-solo-travel-guide",
    label: "Female solo guide",
  },
];

const neighborhoodCards = [
  {
    tag: "Strong first base",
    title: "Upper West Side / Upper East Side",
    text: "Residential, museum-friendly, and calmer without feeling isolated. Good for families, solo travelers, and first visits.",
  },
  {
    tag: "Convenient",
    title: "Midtown near major avenues",
    text: "Easy for Broadway, stations, and hotel access. Pick bright hotel blocks and avoid wandering quiet side streets late.",
  },
  {
    tag: "Good balance",
    title: "Chelsea / Flatiron",
    text: "Restaurants, simple transportation, and walkable evenings with fewer tourist bottlenecks than Times Square.",
  },
  {
    tag: "Daytime anchor",
    title: "Lower Manhattan",
    text: "Great for ferries, 9/11 Memorial, and bridge routes. After dark, plan the exact station or rideshare pickup.",
  },
  {
    tag: "Calmer stay",
    title: "Brooklyn Heights / DUMBO",
    text: "Scenic and relaxed, but late returns work best when the route is direct or you use a cab.",
  },
  {
    tag: "Use timing",
    title: "Nightlife pockets",
    text: "LES, East Village, Williamsburg, and Hell's Kitchen can be fun, but stay on active streets and leave with a return plan.",
  },
];

const situationCards = [
  {
    label: "Subway",
    title: "Transit is part of the route home",
    steps: ["Keep late-night rides direct", "Avoid complicated transfers when tired", "Use the subway guide for platform details"],
  },
  {
    label: "Street",
    title: "A block suddenly feels quiet",
    steps: ["Turn back to the avenue", "Enter a hotel, store, or restaurant", "Do not keep walking just to save two minutes"],
  },
  {
    label: "Tourist zone",
    title: "Someone is pushing a deal or photo",
    steps: ["Keep moving without debate", "Do not hand over your phone or wallet", "Step toward staff or a busy storefront"],
  },
  {
    label: "Late return",
    title: "Dinner or Broadway ends late",
    steps: ["Choose the simplest route before leaving", "Use a marked cab stand or app pickup", "Avoid park shortcuts and quiet service streets"],
  },
  {
    label: "Hotel",
    title: "You are checking in alone",
    steps: ["Ask staff to write the room number", "Check the lock, latch, and peephole", "Do not share your floor or room in public"],
  },
  {
    label: "Phone",
    title: "You need directions in public",
    steps: ["Step aside before checking the map", "Keep a firm grip in crowded places", "Download your route before going underground"],
  },
];

const sourceCards = [
  {
    title: "NYPD crime context",
    text: "As of September 2026, citywide major crime is down 6.6% year-to-date (86,023 vs. 92,057 incidents). Murders fell 19.8% (203 vs. 253). Check official CompStat reporting for current citywide and precinct-level trends instead of relying on viral anecdotes.",
    href: "https://www.nyc.gov/site/nypd/stats/crime-statistics/compstat.page",
    label: "Open NYPD CompStat",
  },
  {
    title: "MTA transit safety",
    text: "Transit is one part of visitor safety. Use MTA safety guidance for current subway, bus, and station practices, then use the dedicated Travels Americas subway guide for platform, train-car, and route-specific advice.",
    href: "https://new.mta.info/safety-and-security",
    label: "Open MTA safety",
  },
];

const emergencyCards = [
  {
    title: "Emergency",
    number: "911",
    text: "Call for immediate danger, medical emergencies, fires, or a crime in progress.",
  },
  {
    title: "Non-emergency city help",
    number: "311",
    text: "Use for city services, lost property direction, noise issues, and non-urgent local help.",
  },
  {
    title: "Immediate reset move",
    number: "Step inside",
    text: "Enter a hotel lobby, store, restaurant, museum, or staffed station before making your next decision.",
  },
];

const faqs = [
  {
    question: "Is New York City safe to visit in 2026?",
    answer: "Yes for most visitors who stay in active areas and plan late-night routes carefully. The data supports it: citywide major crime fell 6.6% year-to-date through September 2026, and the NYPD recorded the fewest murders for the first nine months of any year on record. Most visitor incidents involve pickpocketing or scams in crowded areas, not violent crime.",
  },
  {
    question: "How safe is New York City right now?",
    answer: "Safer than it has been in years. Year-to-date major crime dropped 6.6% through September 2026 (86,023 vs. 92,057 incidents) with declines in every borough, and murders reached a record low for the first nine months of any year. Risk for visitors is concentrated in petty theft in busy tourist zones rather than serious crime.",
  },
  {
    question: "Is Manhattan safe for tourists?",
    answer: "Manhattan — especially Midtown, the Upper West and Upper East Sides, Chelsea, and Lower Manhattan — is busy, heavily policed, and where most tourists stay safely. Crowded spots like Times Square call for pickpocket awareness, but violent crime is rare in these areas.",
  },
  {
    question: "Is it safe to travel to NYC alone?",
    answer: "Solo travel in NYC is common and manageable. Stay in central, well-connected neighborhoods, keep late-night routes simple, tell someone your plans, and use a rideshare when the route home feels too quiet. Our dedicated solo and female-solo guides cover this in detail.",
  },
  {
    question: "Is the NYC subway safe at night?",
    answer: "For broad NYC safety planning, treat the subway as one part of your route decision: daytime rides are usually straightforward, while late-night trips should be simple and direct. For platform, train-car, Help Point, and station-specific advice, use the dedicated subway safety guide.",
  },
  {
    question: "Are Tribeca, DUMBO, and Brooklyn Heights safe at night?",
    answer: "These are among the calmer, lower-crime neighborhoods visitors stay in. They feel quiet after dark, so the main consideration is the route home — favor a direct route or a cab over a long walk from a distant station.",
  },
  {
    question: "Where should first-time visitors stay in NYC?",
    answer: "Upper West Side, Upper East Side, Midtown, Chelsea, Flatiron, and Brooklyn Heights are practical choices because they combine hotels, food, active streets, and simple transportation.",
  },
  {
    question: "What should I do if I feel unsafe in NYC?",
    answer: "Step into a public place such as a hotel lobby, store, restaurant, museum, or staffed station, and call 911 for immediate danger or 311 for non-urgent help.",
  },
];

export default function NYCSafetyGuideClient() {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.headerSpacer} />

        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span>/</span>
              <Link href="/destination/nyc">New York City</Link>
              <span>/</span>
              <span>Safety Guide</span>
            </nav>

            <p className={styles.eyebrow}>NYC safety guide</p>
            <h1>Is New York City Safe to Visit in 2026?</h1>
            <Byline />
            <p className={styles.lede}>
              Yes for most visitors, with smart routing. Citywide major crime is down 6.6% year-to-date through September 2026 and murders are at record lows — but street smarts still matter. This guide shows where to stay, what changes after dark, how to avoid tourist scams, and what to do when a situation feels off.
            </p>

            <div className={styles.actions}>
              <Link className={styles.primaryButton} href="/destination/nyc/hotel?from=nyc-safety-guide">
                See safe-area hotels
              </Link>
              <Link className={styles.secondaryButton} href="#situations">
                Review real situations
              </Link>
            </div>

            <div className={styles.contextLine}>
              <span>Last updated October 16, 2026</span>
              <span>No safety guarantee</span>
              <span>Official source links included</span>
            </div>
          </div>

          <div className={styles.heroMedia}>
            <Image
              src="/data/metadataimage/nyc-night-hero.webp"
              alt="Lower Manhattan skyline lit at night across the water"
              fill
              priority
              sizes="(max-width: 900px) 100vw, 48vw"
            />
            <div className={styles.verdict}>
              <span>Practical answer</span>
              <strong>Safe when you stay in active areas and plan late returns.</strong>
            </div>
          </div>
        </section>

        <NycHotelPlansCTA />

        <EmailSignup
          source="nyc-safety-guide-hero-checklist"
          city="NYC"
          headline="Get the NYC solo safety checklist"
          subheadline="Airport arrivals, subway tips, late-night returns, scam warnings and who to call, in one printable 2-page PDF."
          buttonLabel="Send me the checklist"
          offerName="NYC solo safety checklist"
          successMessage="Your NYC solo safety checklist is on its way."
        />

        <section className={styles.quickAnswer} aria-labelledby="quick-answer-heading">
          <div>
            <p className={styles.eyebrow}>Traveler verdict</p>
            <h2 id="quick-answer-heading">The safer NYC trip is built around simple defaults</h2>
          </div>
          <div className={styles.defaultGrid}>
            {safetyDefaults.map((item) => (
              <article className={styles.defaultCard} key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.guideRouter} aria-labelledby="guide-router-heading">
          <div className={styles.sectionHeader}>
            <p className={styles.eyebrow}>Use the right guide</p>
            <h2 id="guide-router-heading">Start broad here, then go deeper only where needed</h2>
            <p>
              This page is the parent NYC safety hub. Use the specialist guides when your question is really about the subway, late-night plans, or solo female travel.
            </p>
          </div>
          <div className={styles.routerGrid}>
            {guideRoutes.map((route) => (
              <article className={styles.routerCard} key={route.title}>
                <h3>{route.title}</h3>
                <p>{route.text}</p>
                <Link href={route.href}>{route.label}</Link>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.sectionStack} aria-labelledby="neighborhood-heading">
          <div className={styles.sectionHeader}>
            <p className={styles.eyebrow}>Where it feels easiest</p>
            <h2 id="neighborhood-heading">Neighborhood guidance for visitors</h2>
            <p>
              A neighborhood is not automatically safe or unsafe all day. For visitors, the better question is whether the area gives you clear transit, food, lights, and backup options.
            </p>
          </div>
          <div className={styles.neighborhoodGrid}>
            {neighborhoodCards.map((card) => (
              <article className={styles.neighborhoodCard} key={card.title}>
                <span>{card.tag}</span>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
                <NeighborhoodHotelLink area={card.title} source="nyc-safety-neighborhood" />
              </article>
            ))}
          </div>
        </section>

        <section id="situations" className={styles.sectionStack} aria-labelledby="situations-heading">
          <div className={styles.sectionHeader}>
            <p className={styles.eyebrow}>Real situations</p>
            <h2 id="situations-heading">What to do when the plan changes</h2>
            <p>
              Travelers do not need dramatic warnings. They need fast defaults for common moments: quiet platforms, late returns, pushy street interactions, and finding the right way back.
            </p>
          </div>
          <div className={styles.situationGrid}>
            {situationCards.map((card) => (
              <article className={styles.situationCard} key={card.title}>
                <span>{card.label}</span>
                <h3>{card.title}</h3>
                <ul>
                  {card.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.checklistCta} aria-labelledby="safety-checklist-heading">
          <div className={styles.checklistCopy}>
            <p className={styles.eyebrow}>Save the safety defaults</p>
            <h2 id="safety-checklist-heading">Send the NYC solo safety checklist to your inbox</h2>
            <p>
              Keep the key hotel, walking, late-night, tourist scam, and reset moves handy before your first day in the city.
            </p>
          </div>
          <EmailSignup
            source="nyc-safety-guide-checklist"
            city="NYC"
            headline="Save the NYC safety checklist"
            subheadline="Keep hotel, walking, late-night, scam, and reset tips handy before your first day in the city."
            buttonLabel="Send me the checklist"
            offerName="NYC safety checklist"
            successMessage="Your NYC safety checklist is on its way."
          />
        </section>

        <section id="subway-safety" className={styles.splitSection} aria-labelledby="night-heading">
          <div>
            <p className={styles.eyebrow}>After dark</p>
            <h2 id="night-heading">Night safety is mostly about the route home</h2>
            <p>
              NYC can feel energetic and safe late at night in the right places. The risk rises when a traveler is tired, on a quiet block, unsure of the route home, or trying to save money with a complicated plan.
            </p>
            <Link className={styles.textLink} href="/destination/nyc/is-nyc-safe-at-night">
              Read the dedicated NYC night safety guide
            </Link>
            <Link className={styles.textLink} href="/destination/nyc/subway-safety-guide">
              Read the dedicated NYC subway safety guide
            </Link>
          </div>
          <div className={styles.rulePanel}>
            <h3>Late-night decision rule</h3>
            <p>
              If your route requires a long transfer, a quiet walk, or uncertainty after dark, spend the extra money on a cab or rideshare.
            </p>
          </div>
        </section>

        <section className={styles.sourceSection} aria-labelledby="source-heading">
          <div className={styles.sectionHeader}>
            <p className={styles.eyebrow}>Trust cue</p>
            <h2 id="source-heading">Use official data for current conditions</h2>
            <p>
              Safety pages should not pretend one number captures an entire city. Use official sources for current context, then apply street-level judgment to your exact route.
            </p>
          </div>
          <div className={styles.sourceGrid}>
            {sourceCards.map((source) => (
              <article className={styles.sourceCard} key={source.title}>
                <h3>{source.title}</h3>
                <p>{source.text}</p>
                <a href={source.href} target="_blank" rel="noreferrer">
                  {source.label}
                </a>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.emergencySection} aria-labelledby="emergency-heading">
          <div className={styles.sectionHeader}>
            <p className={styles.eyebrow}>If something feels wrong</p>
            <h2 id="emergency-heading">Do this before you overthink it</h2>
          </div>
          <div className={styles.emergencyGrid}>
            {emergencyCards.map((card) => (
              <article className={styles.emergencyCard} key={card.title}>
                <span>{card.title}</span>
                <strong>{card.number}</strong>
                <p>{card.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.faqSection} aria-labelledby="faq-heading">
          <div className={styles.sectionHeader}>
            <p className={styles.eyebrow}>Quick answers</p>
            <h2 id="faq-heading">NYC safety FAQ</h2>
          </div>
          <div className={styles.faqGrid}>
            {faqs.map((faq) => (
              <article className={styles.faqCard} key={faq.question}>
                <h3>{faq.question}</h3>
                <p>{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.nextSteps} aria-label="Related NYC planning guides">
          <Link href="/destination/nyc/best-areas-to-stay">Best areas to stay</Link>
          <Link href="/destination/nyc/subway-safety-guide">NYC subway safety guide</Link>
          <Link href="/destination/nyc/things-to-do">Things to do in NYC</Link>
          <Link href="/destination/nyc/landmark">NYC landmarks guide</Link>
          <Link href="/destination/nyc/food">Where to eat in NYC</Link>
          <Link href="/destination/nyc/nyc-female-solo-travel-guide">Female solo guide</Link>
          <Link href="/destination/nyc/solo-trip-to-nyc">Solo trip guide</Link>
          <Link href="/destination/nyc/group-travel">NYC group travel</Link>
          <Link href="/destination/nyc/neighborhood-guide">Neighborhood guide</Link>
        </section>
      </main>
      <BookingCTA
        variant="full"
        text="Choose a hotel in a practical NYC neighborhood"
        href="/destination/nyc/hotel?from=nyc-safety-guide"
        label="See NYC hotels"
      />
      <Footer />
    </>
  );
}
