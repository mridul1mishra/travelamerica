import Link from "next/link";
import styles from "./editorial.module.css";
import Byline from "@/app/components/Byline/Byline";

// Fact-checked 29 Nov 2026: hotel locations confirmed from each hotel's own site, see
// docs/cities/la/fact-checks/la-hotel-guide-fact-check-2026-11-29.md. Parking and fee examples come from the hotels'
// own pages, see docs/cities/la/fact-checks/la-hotel-fees-official-urls-2026-11-29.md:
// - Loews Hollywood: https://www.loewshotels.com/hollywood-hotel
// - Hilton Universal City: https://www.hilton.com/en/hotels/buruchf-hilton-los-angeles-universal-city/hotel-info/
// - Fairmont Miramar: https://www.fairmont.com/en/hotels/santa-monica/fairmont-miramar-hotel-bungalows/guest-services.html
// - Hyatt Regency LAX: removed from the page. A first report quoted its FAQs page; a re-check of the Hyatt
//   homepage found no fees. Re-add only after someone opens the FAQs page and confirms.
// - Loews also confirmed at https://www.loewshotels.com/hollywood-hotel/faqs; Fairmont at https://www.fairmont.com/santa-monica/guest-services/
// Hotels named come from content/cities/losangeles/hotel-neighborhood-assignments.json.
// The LA hotel list has no hotel tiers, so no tier section is shown.
export default function HotelGuide() {
  return (
    <section className={styles.wrap} aria-labelledby="la-hotels-heading">
      <h2 id="la-hotels-heading">Choosing where to stay in Los Angeles</h2>
      <Byline updated="November 2026" />
      <p className={styles.lead}>
        Los Angeles is spread out, and the area you pick decides how far you travel every day. A
        hotel that looks cheap but sits far from where you plan to spend your time can cost you
        more in transport. Choose the area first, then compare hotels inside it.
      </p>

      <div className={styles.cards}>
        <article className={styles.card}>
          <span className={styles.tag}>Downtown</span>
          <h3>Downtown, South Park and L.A. LIVE</h3>
          <p>
            Many of the hotels in this list are Downtown, across South Park and L.A. LIVE, Bunker
            Hill, the Financial District, the Historic Core and Little Tokyo. Hotels here include
            JW Marriott Los Angeles L.A. LIVE, The Ritz-Carlton, Los Angeles and The Biltmore. It
            suits a stay built around Downtown events, and Metro rail serves the area.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Hollywood and Universal</span>
          <h3>Hollywood, Universal City and North Hollywood</h3>
          <p>
            Hollywood hotels include Loews Hollywood Hotel and Kimpton Everly Hotel. Hilton Los
            Angeles/Universal City and Sheraton Universal Hotel are in Universal City. Check the
            hotel&apos;s own page for how far it is from the places you plan to visit, rather than
            assuming a short walk.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Westside and coast</span>
          <h3>Beverly Hills, Century City, Santa Monica and Venice</h3>
          <p>
            Beverly Hills hotels include Beverly Wilshire and The Beverly Hills Hotel, Century City
            has Fairmont Century Plaza, and Santa Monica has Fairmont Miramar and Santa Monica Proper
            Hotel. Hotel Erwin is in Venice. Expect a longer ride to Downtown from this side of the
            city.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Near the airport</span>
          <h3>LAX area</h3>
          <p>
            Hotels near LAX include Sheraton Gateway, Hilton Los Angeles Airport, Renaissance Los
            Angeles Airport Hotel, The Westin Los Angeles Airport and Hyatt Regency Los Angeles
            International Airport. They suit an early flight or a late arrival, but they are not
            close to most sights, so plan the transfer. See{" "}
            <Link href="/destination/la/flight">getting from the airport to your hotel</Link>.
          </p>
        </article>
      </div>

      <div className={styles.block}>
        <h3>Before you pay</h3>
        <ul className={styles.list}>
          <li>
            <strong>Check fees and parking on the hotel&apos;s own page.</strong> Many Los Angeles
            hotels charge for parking, and some add daily fees on top of the room rate. As the
            hotels list them, checked on November 29, 2026: Loews Hollywood Hotel lists self-parking
            at $25 plus tax per vehicle per day, valet at $65 plus tax per night, and a daily
            destination fee of $30 plus tax. Hilton Los Angeles/Universal City lists self-parking at $53 per day
            and valet at $63, plus a 10.25% city tax. Fairmont Miramar lists overnight valet at $79
            plus tax per night and a daily Resort Experience Fee of $50 plus taxes. Hotels
            change these amounts, and a hotel that does not list a fee may still charge one, so
            confirm the total on your booking. See the{" "}
            <Link href="/destination/la/best-areas-to-stay">best areas to stay</Link> for more
            parking examples.
          </li>
          <li>
            <strong>Check where the entrance is and how you will get there.</strong> A hotel that is
            close on a map may still be a long trip once you account for roads, so confirm the
            entrance and transport before you book.
          </li>
          <li>
            <strong>Check the cancellation terms and the check-in time</strong> before you book a
            non-refundable rate. If you land in the morning, ask about early check-in or bag
            storage rather than assuming the room will be ready.
          </li>
        </ul>
        <p className={styles.links}>
          Keep planning: <Link href="/destination/la/best-areas-to-stay">Best areas to stay</Link>{" "}
          · <Link href="/destination/la/neighborhood-guide">Neighborhood guide</Link> ·{" "}
          <Link href="/destination/la/safety-guide">LA safety guide</Link>
        </p>
      </div>
    </section>
  );
}
