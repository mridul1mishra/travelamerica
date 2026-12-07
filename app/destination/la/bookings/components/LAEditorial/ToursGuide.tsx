import Link from "next/link";
import styles from "./editorial.module.css";
import Byline from "@/app/components/Byline/Byline";

// Fact-checked 29 Nov 2026 against each attraction's official site, see
// docs/cities/la/fact-checks/la-tours-guide-fact-check-2026-11-29.md. The names come from
// content/cities/losangeles/booking/thingstodo.json. Ticket policies the official sites did not
// state (Ripley's, LACMA, Battleship IOWA) are left out. Parking and show prices are volatile.
// - Getty Center: https://www.getty.edu/visit/center/ and /parking-and-transportation/
// - Griffith Observatory: https://griffithobservatory.lacity.gov/visit/
// - The Broad: https://www.thebroad.org/visit/know-you-go-faq
export default function ToursGuide() {
  return (
    <section className={styles.wrap} aria-labelledby="la-tours-heading">
      <h2 id="la-tours-heading">Planning Los Angeles tours and tickets</h2>
      <Byline updated="November 2026" />
      <p className={styles.lead}>
        Los Angeles attractions are spread across the city, so plan each day around one or two
        areas rather than trying to cross town several times. Ticket rules, opening hours and
        parking are set by each attraction and can change, so check its official site before you
        build the day around it.
      </p>

      <div className={styles.cards}>
        <article className={styles.card}>
          <span className={styles.tag}>Hollywood and Universal</span>
          <h3>Studios and Hollywood attractions</h3>
          <p>
            Universal Studios Hollywood is at 100 Universal City Plaza in Universal City, and
            Ripley&apos;s Believe It or Not! Hollywood is at 6780 Hollywood Boulevard. Universal
            says its online tickets are discounted from the front-gate price. A theme-park day
            usually fills the whole day, so do not stack another big attraction on top of it. See the{" "}
            <Link href="/destination/la/best-areas-to-stay">best areas to stay</Link> for how to
            get to each area.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Museums</span>
          <h3>Museums and galleries</h3>
          <p>
            The list includes the Getty Center, the Academy Museum of Motion Pictures (6067 Wilshire
            Boulevard), the Natural History Museum of Los Angeles County (900 Exposition Boulevard),
            The Broad (221 S. Grand Avenue) and the Los Angeles County Museum of Art (5905 Wilshire
            Boulevard). The Academy Museum says advance reservations are encouraged, and the Natural
            History Museum says advance online tickets are highly recommended to ensure entry. They
            are in different parts of the city, so pair museums that are close together and check
            each museum&apos;s own site for opening days and entry rules.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Sights and tours</span>
          <h3>Observatory, battleship and city tours</h3>
          <p>
            Griffith Observatory (2800 East Observatory Road) and Battleship IOWA Museum in San Pedro
            are on the list, along with audio and self-guided tours of Hollywood, Chinatown and
            Downtown. A self-guided audio tour is a different product from an entry ticket, so read
            what it includes before you pay.
          </p>
        </article>
      </div>

      <div className={styles.block}>
        <h3>Before you book</h3>
        <ul className={styles.list}>
          <li>
            <strong>Check what the ticket covers.</strong> Some attractions on this list have free
            general admission. The Getty Center says admission is free but needs a timed-entry
            reservation, with parking listed at $25 per car, $15 after 3 p.m. and $10 after 6 p.m.
            Griffith Observatory calls itself a free-admission facility, with paid parking closest
            to the building and ticketed Planetarium shows. The Broad says general admission is
            always free, with timed tickets. A paid listing for one of these may be a tour or an
            add-on, so check the attraction&apos;s own site before you pay. Prices and rules can
            change; these were checked on November 29, 2026.
          </li>
          <li>
            <strong>Check the date, time and cancellation terms</strong> before you pay, especially
            on a non-refundable ticket. Our listings send you to the provider to check current
            prices and availability.
          </li>
          <li>
            <strong>Check parking and how you will get there.</strong> Several attractions are
            away from rail lines. See our{" "}
            <Link href="/destination/la/la-metro-map">LA Metro map</Link> for how the lines connect.
          </li>
        </ul>
        <p className={styles.links}>
          Keep planning: <Link href="/destination/la/things-to-do">Things to do in Los Angeles</Link>{" "}
          · <Link href="/destination/la/itinerary">3-day itinerary</Link> ·{" "}
          <Link href="/destination/la/food">Where to eat</Link>
        </p>
      </div>
    </section>
  );
}
