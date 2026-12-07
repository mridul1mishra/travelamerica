import Link from "next/link";
import styles from "./editorial.module.css";
import Byline from "@/app/components/Byline/Byline";

// Fact-checked 29 Nov 2026 against each attraction's own site. Full quotes and URLs:
// docs/cities/orlando/fact-checks/orlando-tours-guide-fact-check-2026-11-29.md
// Rules that are not stated here were NOT FOUND on the official pages, so they are not claimed.
// Not claimed on purpose: any price, a 15-day combination-ticket window (official pages differ),
// free general admission, timed-entry rules for Ripley's, WonderWorks and Museum of Illusions.
export default function ToursGuide() {
  return (
    <section className={styles.wrap} aria-labelledby="orl-tours-heading">
      <h2 id="orl-tours-heading">Planning Orlando tours and tickets</h2>
      <Byline updated="November 2026" />
      <p className={styles.lead}>
        This list covers Orlando attractions outside the big theme parks. For Walt Disney World and
        Universal Orlando, use the parks&apos; own official sites for tickets and rules. Ticket
        rules, opening hours and admission policies are set by each attraction and can change. The
        details below were checked on each attraction&apos;s own site on November 29, 2026, so check
        the site again before you build a day around one.
      </p>

      <div className={styles.cards}>
        <article className={styles.card}>
          <span className={styles.tag}>Family attractions</span>
          <h3>Crayola Experience, WonderWorks and Ripley&apos;s</h3>
          <p>
            Crayola Experience Orlando is at The Florida Mall, 8001 S. Orange Blossom Trail.
            WonderWorks Orlando is at 9067 International Drive, and Ripley&apos;s Believe It or Not!
            Orlando is at 8201 International Drive. Crayola says you can buy tickets at the
            attraction, and that online tickets are valid for the date you choose. WonderWorks says
            online purchases guarantee a ticket and speed up check-in, but you still visit the
            admissions counter for verification. It also says the last ticket is sold and the doors
            lock one hour before closing. Ripley&apos;s says its tickets are valid for one year.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Aquarium and wax museum</span>
          <h3>SEA LIFE Orlando and Madame Tussauds Orlando</h3>
          <p>
            SEA LIFE Orlando is at 8449 International Drive and Madame Tussauds Orlando is at 8387
            International Drive. SEA LIFE says its admission tickets are date and time specific,
            with exceptions for some gift and third-party tickets. Madame Tussauds says all of its
            tickets are date and time specific, and that same-day tickets bought at the attraction
            depend on availability. The two sell a combination ticket. Its validity is worded
            differently on the official pages, so read the ticket&apos;s own conditions, and plan
            to use both on the same day.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Illusions</span>
          <h3>Museum of Illusions Orlando</h3>
          <p>
            Museum of Illusions Orlando lists its address as 8441 International Drive, Suite 250, at
            ICON Park. It says tickets are available online or by walk-in, with walk-ins subject to
            capacity, and it recommends booking online in advance.
          </p>
        </article>
      </div>

      <div className={styles.block}>
        <h3>Children, adults and free entry</h3>
        <ul className={styles.list}>
          <li>
            <strong>Free entry for young children differs by attraction.</strong> The attractions
            say children 2 and under are free at Crayola Experience, 3 and under at WonderWorks,
            under 2 at Madame Tussauds, 1 and under at SEA LIFE and 4 and under at Museum of
            Illusions. We did not find a free-child policy for Ripley&apos;s on its official pages.
            Free entry for young children is not the same as free general admission, and we did not find free general admission described on any of these official pages.
          </li>
          <li>
            <strong>Some visitors need an adult with them.</strong> Crayola asks for adult
            supervision of children under 15. WonderWorks asks that guests under 18 are with a
            parent or guardian aged 21 or over. SEA LIFE asks that visitors under 18 are with an
            adult. Madame Tussauds asks that guests aged 17 and under are with an adult aged 18 or
            over. Museum of Illusions asks that children 12 and under are with an adult.
          </li>
          <li>
            <strong>Some rides at WonderWorks have height limits.</strong> These apply to
            individual rides, not to entry to the building. They are listed on WonderWorks&apos;
            own contact page.
          </li>
          <li>
            <strong>Discounts can need ID.</strong> Crayola asks for valid ID for its senior
            discount, and Ripley&apos;s asks you to mention a discount on arrival and show proper
            ID. We did not find an ID requirement for ordinary admission.
          </li>
        </ul>
      </div>

      <div className={styles.block}>
        <h3>Before you book</h3>
        <ul className={styles.list}>
          <li>
            <strong>Check what the ticket covers.</strong> Entry-only tickets, photo packages and
            combination tickets are different products. SEA LIFE and Madame Tussauds also advertise
            a free Orlando Eye admission with eligible paid tickets. That is a condition of the
            offer, not free entry to the aquarium or wax museum.
          </li>
          <li>
            <strong>Check the date, time and cancellation terms</strong> before you pay, especially
            on a non-refundable ticket. Our listings send you to the provider to check current
            prices and availability.
          </li>
          <li>
            <strong>Check the official pages for your attraction:</strong>{" "}
            <a
              href="https://www.crayolaexperience.com/orlando/plan-your-visit/faqs"
              target="_blank"
              rel="noopener noreferrer"
            >
              Crayola Experience
            </a>{" "}
            ·{" "}
            <a
              href="https://www.wonderworksonline.com/orlando/contact-wonderworks-orlando/ticket-prices/"
              target="_blank"
              rel="noopener noreferrer"
            >
              WonderWorks
            </a>{" "}
            ·{" "}
            <a
              href="https://www.ripleys.com/attractions/ripleys-believe-it-or-not-orlando/faq"
              target="_blank"
              rel="noopener noreferrer"
            >
              Ripley&apos;s
            </a>{" "}
            ·{" "}
            <a
              href="https://www.visitsealife.com/orlando/tickets-passes/"
              target="_blank"
              rel="noopener noreferrer"
            >
              SEA LIFE
            </a>{" "}
            ·{" "}
            <a
              href="https://www.madametussauds.com/orlando/tickets/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Madame Tussauds
            </a>{" "}
            ·{" "}
            <a href="https://moiorlando.com/faq/" target="_blank" rel="noopener noreferrer">
              Museum of Illusions
            </a>
            .
          </li>
        </ul>
        <p className={styles.links}>
          Keep planning: <Link href="/destination/orlando/things-to-do">Things to do in Orlando</Link>{" "}
          · <Link href="/destination/orlando/free-things-to-do">Free things to do</Link> ·{" "}
          <Link href="/destination/orlando/itinerary">Itinerary</Link>
        </p>
      </div>
    </section>
  );
}
