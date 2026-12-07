import Link from "next/link";
import styles from "./editorial.module.css";
import Byline from "@/app/components/Byline/Byline";

// Fact-checked 29 Nov 2026 against official LAX, LAWA, Metro and airport pages, see
// docs/cities/la/fact-checks/la-flight-guide-fact-check-2026-11-29.md. Long Beach, Ontario and John Wayne airports were
// not confirmed as describing themselves as serving Los Angeles, so they are not named here.
// No fares (other than the confirmed FlyAway fare), times or distances are given on purpose.
export default function FlightGuide() {
  return (
    <section className={styles.wrap} aria-labelledby="la-airport-heading">
      <h2 id="la-airport-heading">Flying to Los Angeles: getting from the airport to your hotel</h2>
      <Byline updated="November 2026" />
      <p className={styles.lead}>
        Los Angeles International Airport (LAX) is the main airport for Los Angeles. Check
        LAX&apos;s own site for current pickup points before you travel, then choose how you will
        reach your hotel based on the area you are staying in.
      </p>

      <div className={styles.cards}>
        <article className={styles.card}>
          <span className={styles.tag}>Taxi and rideshare</span>
          <h3>Taxis, Uber and Lyft</h3>
          <p>
            LAX says taxis and ride apps pick up at LAX-it, a separate pickup area, and not at the
            terminal curbs. LAX lists free LAX-it shuttles from the first level outside baggage
            claim at each terminal, and you can also walk to LAX-it from Terminal 1. Some premium
            services, such as Uber Black and Lyft Lux, still pick up at the terminals.
          </p>
          <p>
            Check the total fare in the app, or ask the taxi driver for an estimate, before you set
            off.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Bus</span>
          <h3>LAX FlyAway</h3>
          <p>
            The FlyAway bus serves the airport terminals, Van Nuys and Union Station. LAWA lists the
            one-way fare as $15 from November 19, 2026. Check the schedule and the stop nearest
            your hotel on LAX&apos;s FlyAway page before you rely on it.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Metro</span>
          <h3>Metro rail from the airport</h3>
          <p>
            Metro lists a free, frequent shuttle from the LAX terminals to the LAX/Metro Transit
            Center, which the C Line and K Line serve. The rail line you need depends on where you are staying,
            so check your route on Metro&apos;s own trip planner. See our{" "}
            <Link href="/destination/la/la-metro-map">LA Metro map</Link> for how the lines connect.
          </p>
        </article>
      </div>

      <div className={styles.block}>
        <h3>Other ways to get to your hotel</h3>
        <ul className={styles.list}>
          <li>
            <strong>Your hotel decides the best option:</strong> Santa Monica, Hollywood, Downtown
            and the Westside are in different directions from the airport. Pick the transfer after
            you pick the area.
          </li>
          <li>
            <strong>Other airports:</strong> Hollywood Burbank Airport describes itself as a gateway
            to Los Angeles. If you fly into it or another Southern California airport, check that
            airport&apos;s own site for ground transportation.
          </li>
        </ul>
      </div>

      <div className={styles.block}>
        <h3>Before you book</h3>
        <ul className={styles.list}>
          <li>
            Count the transfer in the cost of the trip, along with hotel parking and fees, which
            vary by hotel. See{" "}
            <Link href="/destination/la/best-areas-to-stay">
              best areas to stay in Los Angeles
            </Link>{" "}
            for transit and cost notes by area.
          </li>
          <li>
            Fares on this page are samples. Check the current price and the terms with the provider
            before you book.
          </li>
        </ul>
        <p className={styles.links}>
          Keep planning: <Link href="/destination/la/best-areas-to-stay">Best areas to stay</Link>{" "}
          · <Link href="/destination/la/itinerary">3-day itinerary</Link> ·{" "}
          <Link href="/destination/la/neighborhood-guide">Neighborhood guide</Link>
        </p>
      </div>
    </section>
  );
}
