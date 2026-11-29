import Link from "next/link";
import styles from "./editorial.module.css";
import Byline from "@/app/components/Byline/Byline";

// DRAFT, fact-check before removing noindex on /destination/orlando/tours-and-tickets.
// The names below come from content/cities/orlando/thingstodo.json. No prices, hours or ticket
// terms are given on purpose.
// Claims to confirm from each attraction's own site: address and area of Crayola Experience Orlando,
// WonderWorks Orlando, Ripley's Believe It or Not! Orlando, SEA LIFE Orlando, Madame Tussauds
// Orlando and Museum of Illusions Orlando; whether each sells timed or dated tickets; age or
// ID rules; whether SEA LIFE and Madame Tussauds sell a combination ticket.
export default function ToursGuide() {
  return (
    <section className={styles.wrap} aria-labelledby="orl-tours-heading">
      <h2 id="orl-tours-heading">Planning Orlando tours and tickets</h2>
      <Byline updated="November 2026" />
      <p className={styles.lead}>
        This list covers Orlando attractions outside the big theme parks. For Walt Disney World and
        Universal Orlando, use the parks&apos; own official sites for tickets and rules. Ticket
        rules, opening hours and parking are set by each attraction and can change, so check its
        official site before you build a day around it.
      </p>

      <div className={styles.cards}>
        <article className={styles.card}>
          <span className={styles.tag}>Family attractions</span>
          <h3>Crayola Experience, WonderWorks and Ripley&apos;s</h3>
          <p>
            Crayola Experience Orlando, WonderWorks Orlando and Ripley&apos;s Believe It or Not!
            Orlando are indoor attractions that suit a half day. Check each attraction&apos;s own
            site for its address, so you can pair it with something nearby.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Aquarium and wax museum</span>
          <h3>SEA LIFE Orlando and Madame Tussauds Orlando</h3>
          <p>
            SEA LIFE Orlando and Madame Tussauds Orlando each sell their own entry tickets, and the
            list also has a combined ticket for the two. Read what a combined ticket includes
            before you buy it, and check whether it is for the same day.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Illusions</span>
          <h3>Museum of Illusions Orlando</h3>
          <p>
            Museum of Illusions Orlando is a short indoor visit that can fit between other plans.
            Check its own site for hours and ticket rules.
          </p>
        </article>
      </div>

      <div className={styles.block}>
        <h3>Before you book</h3>
        <ul className={styles.list}>
          <li>
            <strong>Check what the ticket covers.</strong> Entry-only tickets, photo packages and
            combination tickets are different products. Read the description for what is included
            and what the date means.
          </li>
          <li>
            <strong>Check the date, time and cancellation terms</strong> before you pay, especially
            on a non-refundable ticket. Our listings send you to the provider to check current
            prices and availability.
          </li>
          <li>
            <strong>Check parking and how you will get there.</strong> Orlando attractions are
            spread out, so confirm the route before you plan a day around one.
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
