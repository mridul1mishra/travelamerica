import Link from "next/link";
import styles from "./editorial.module.css";
import Byline from "@/app/components/Byline/Byline";

// Fact-checked 29 Nov 2026 against official pages, see
// docs/cities/orlando/fact-checks/orlando-flight-guide-fact-check-2026-11-29.md.
// - MCO ride share: https://flymco.com/ground-transportation/ride-share/
// - MCO taxis and shuttles: https://flymco.com/customs/
// - Lynx routes: https://www.golynx.com/maps-schedules/routes-schedules.stml
// - Brightline Orlando station: https://www.gobrightline.com/train-stations/fl/orlando
// Not confirmed, so not claimed: Mears Connect, and that the Brightline station is inside Terminal C.
// No fares, times or distances are given on purpose.
export default function FlightGuide() {
  return (
    <section className={styles.wrap} aria-labelledby="orl-airport-heading">
      <h2 id="orl-airport-heading">Flying to Orlando: getting from the airport to your hotel</h2>
      <Byline updated="November 2026" />
      <p className={styles.lead}>
        Orlando International Airport (MCO) is the main airport for Orlando. Orlando Sanford
        International Airport (SFB) is a separate airport that also serves the area. Where you stay
        decides the best way in, because Disney, Universal, International Drive and Downtown are in
        different directions from the airport. Pick the area first, then the transfer.
      </p>

      <div className={styles.cards}>
        <article className={styles.card}>
          <span className={styles.tag}>Rideshare and taxi</span>
          <h3>Uber, Lyft and taxis</h3>
          <p>
            MCO lists ride share pickup (Uber, Lyft and others) at the arrivals curb, Level 2 at
            Terminals A and B and Level 6 at Terminal C, 24 hours a day. Taxis wait on the Ground
            Transportation Level (Level 1) at Terminals A and B, and on the bag claim passenger
            pickup level (Level 6) at Terminal C. The airport does not publish a fare, so check the
            total in the app, or ask the taxi for an estimate, before you set off.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Shuttle</span>
          <h3>Shared and private shuttles</h3>
          <p>
            MCO lists shuttle vans, resort transportation and buses on the Ground Transportation
            Level (Level 1) at Terminals A and B. Ask your hotel whether it runs or recommends a
            transfer, and check what it costs and whether you need to book ahead.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Bus</span>
          <h3>Lynx buses</h3>
          <p>
            Lynx lists Route 11, S. Orange Avenue/Orlando Int&apos;l. Airport. Check Lynx&apos;s own
            route map and timetable to see whether a route serves your hotel before you rely on a
            bus.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Train</span>
          <h3>Brightline</h3>
          <p>
            Brightline&apos;s Orlando station connects South Florida and Orlando by high-speed rail. If
            you are arriving from South Florida, check Brightline&apos;s own site for the current
            schedule, and how to get from the station to your hotel.
          </p>
        </article>
      </div>

      <div className={styles.block}>
        <h3>Before you book</h3>
        <ul className={styles.list}>
          <li>
            Count the transfer in the cost of the trip, along with hotel parking and resort fees,
            which vary by hotel. Our{" "}
            <Link href="/destination/orlando/getting-to-orlando">getting to Orlando guide</Link>{" "}
            compares the airports and transfer options in more detail.
          </li>
          <li>
            Fares on this page are samples. Check the current price and the terms with the provider
            before you book.
          </li>
          <li>
            MCO has construction projects under way, and at one it encouraged travelers to allow
            extra time for pickup. Check the airport&apos;s own site for current notices.
          </li>
        </ul>
        <p className={styles.links}>
          Keep planning: <Link href="/destination/orlando/best-areas-to-stay">Best areas to stay</Link>{" "}
          · <Link href="/destination/orlando/itinerary">Itinerary</Link> ·{" "}
          <Link href="/destination/orlando/neighborhood-guide">Neighborhood guide</Link>
        </p>
      </div>
    </section>
  );
}
