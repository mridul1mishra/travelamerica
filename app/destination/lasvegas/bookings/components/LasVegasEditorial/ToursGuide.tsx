import Link from "next/link";
import styles from "./editorial.module.css";
import Byline from "@/app/components/Byline/Byline";

// Fact-checked 29 Nov 2026 against each attraction's official site, see
// docs/cities/lasvegas/fact-checks/lasvegas-tours-guide-fact-check-2026-11-29.md. The names come from
// content/cities/lasvegas/thingstodo.json. No prices, hours or ticket terms are given on purpose.
// Items the official sites did not state (timed tickets, age rules, entrances for most attractions)
// are left out of this page.
export default function ToursGuide() {
  return (
    <section className={styles.wrap} aria-labelledby="lv-tours-heading">
      <h2 id="lv-tours-heading">Planning Las Vegas tours and tickets</h2>
      <Byline updated="November 2026" />
      <p className={styles.lead}>
        Las Vegas attractions are spread between the Strip, Downtown and the resorts themselves, so
        plan the day by area before you buy anything. Ticket rules, opening hours and age limits
        are set by each attraction and can change, so check its official site before you build the
        rest of the day around it.
      </p>

      <div className={styles.cards}>
        <article className={styles.card}>
          <span className={styles.tag}>The Strip</span>
          <h3>Strip attractions</h3>
          <p>
            On the Strip, the LINQ High Roller is on the east side of The LINQ Promenade, Shark Reef
            Aquarium is at Mandalay Bay, Madame Tussauds Las Vegas is at The Venetian in the Grand
            Canal Shoppes, and the Arte Museum is at CityCenter. Pair attractions that are close
            together, and allow for the walk or ride between the north and south ends of the
            Strip.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Downtown</span>
          <h3>Downtown attractions</h3>
          <p>
            The Mob Museum (300 Stewart Avenue) and the Las Vegas Natural History Museum (900 Las
            Vegas Boulevard North) are both Downtown, so they fit best into a day you are already
            spending in that area rather than a quick stop from the Strip. See our{" "}
            <Link href="/destination/lasvegas/best-areas-to-stay">best areas to stay</Link> for how
            to get between the two.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Inside resorts</span>
          <h3>Resort-based experiences</h3>
          <p>
            Some attractions on this list are inside a resort. REAL Bodies and Paranormal, a
            mind-reading magic show, are at Horseshoe Las Vegas, and the Fly LINQ Zipline entrance
            is inside The LINQ Hotel &amp; Casino, next to Rematch Bar. Check the attraction&apos;s own
            page for where to go in and when it opens.
          </p>
        </article>
      </div>

      <div className={styles.block}>
        <h3>Before you book</h3>
        <ul className={styles.list}>
          <li>
            <strong>Check what the ticket covers.</strong> Entry-only tickets, skip-the-line tickets
            and combination tickets are different products. Read the description for what is
            included and what the date or time slot means. Shark Reef Aquarium lists timed ticket
            entry and says it may sell out, and REAL Bodies recommends booking in advance because
            tickets may sell out by the time you arrive.
          </li>
          <li>
            <strong>Check the date, time and cancellation terms</strong> before you pay, especially
            on a non-refundable ticket. Our listings send you to the provider to check current
            prices and availability.
          </li>
          <li>
            <strong>Check age and ID rules</strong> on the attraction&apos;s own site if you are
            travelling with children. For example, Shark Reef Aquarium says children 12 and under
            must be accompanied by a paid adult.
          </li>
          <li>
            <strong>Do not stack too much in one day.</strong> Getting between attractions takes time
            in Las Vegas. See the{" "}
            <Link href="/destination/lasvegas/strip-transportation-map">Strip transportation map</Link>{" "}
            for how people move around.
          </li>
        </ul>
        <p className={styles.links}>
          Keep planning: <Link href="/destination/lasvegas/things-to-do">Things to do in Las Vegas</Link>{" "}
          · <Link href="/destination/lasvegas/itinerary">3-day itinerary</Link> ·{" "}
          <Link href="/destination/lasvegas/food">Where to eat</Link>
        </p>
      </div>
    </section>
  );
}
