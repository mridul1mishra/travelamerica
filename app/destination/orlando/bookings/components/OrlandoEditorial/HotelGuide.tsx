import Link from "next/link";
import styles from "./editorial.module.css";
import Byline from "@/app/components/Byline/Byline";

// Fact-checked 29 Nov 2026: hotel addresses, resort fees and parking confirmed from each hotel's own
// pages, see docs/cities/orlando/fact-checks/orlando-hotel-guide-fact-check-2026-11-29.md (page URLs are listed there).
// Hyatt Regency Grand Cypress parking and the Hard Rock Hotel resort fee were NOT FOUND, so no
// claim is made for them. Hotels named come from
// content/cities/orlando/hotel-neighborhood-assignments.json.
// The Orlando hotel list has no hotel tiers, so no tier section is shown.
export default function HotelGuide() {
  return (
    <section className={styles.wrap} aria-labelledby="orl-hotels-heading">
      <h2 id="orl-hotels-heading">Choosing where to stay in Orlando</h2>
      <Byline updated="November 2026" />
      <p className={styles.lead}>
        In Orlando the area decides your days: how far you drive to the parks, whether you can walk
        to dinner, and what you pay for parking and fees. Choose the area first, then compare
        hotels inside it.
      </p>

      <div className={styles.cards}>
        <article className={styles.card}>
          <span className={styles.tag}>Disney area</span>
          <h3>Disney Springs, Lake Buena Vista and Bonnet Creek</h3>
          <p>
            This is the largest group of hotels in our list near the Disney parks. It includes Hyatt
            Regency Grand Cypress Resort (One Grand Cypress Boulevard), Orlando World Center
            Marriott (8701 World Center Drive) and Conrad Orlando at Evermore (1500 Eastbeach Way).
            Waldorf Astoria Orlando and Signia by Hilton Orlando Bonnet Creek are on Bonnet Creek
            Resort Lane, and Four Seasons Resort Orlando at Walt Disney World Resort is in Lake
            Buena Vista. Check each hotel&apos;s own page for how it connects to the parks.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>I-Drive and Universal</span>
          <h3>International Drive, Universal and SeaWorld</h3>
          <p>
            International Drive and Universal Boulevard have the most hotels in the list, including
            Hyatt Regency Orlando (9801 International Drive), Rosen Centre (9840 International
            Drive) and Hilton Orlando (6001 Destination Parkway). Hard Rock Hotel is at 5800
            Universal Boulevard, the DoubleTree by Hilton at the Entrance to Universal Orlando is at
            5780 Major Boulevard, and Renaissance Orlando at SeaWorld is at 6677 Sea Harbor Drive.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Elsewhere</span>
          <h3>Downtown, Winter Park, Kissimmee and the airport</h3>
          <p>
            Downtown Orlando has hotels such as AC Hotel Orlando Downtown (333 South Garland Avenue)
            and Marriott Orlando Downtown (400 West Livingston Street), and Winter Park has The
            Alfond Inn at Rollins (300 East New England Avenue). Holiday Inn Resort Kissimmee by the
            Parks is at 3011 Maingate Lane in Kissimmee, and Hyatt Regency Orlando International
            Airport is at 9300 Jeff Fuqua Boulevard. These suit a particular plan, such as
            Downtown events or an early flight, more than a first park trip.
          </p>
        </article>
      </div>

      <div className={styles.block}>
        <h3>Before you pay</h3>
        <ul className={styles.list}>
          <li>
            <strong>Check fees and parking on the hotel&apos;s own page.</strong> Many Orlando
            hotels charge a daily resort fee, parking or both on top of the room rate. As the
            hotels list them, checked on November 29, 2026: Hyatt Regency Grand Cypress lists a $50
            daily resort fee; Orlando World Center Marriott lists a $52 resort fee per room per
            night, plus $40 a day for self-parking and $61 for valet; Hilton Orlando lists a $47
            daily resort charge, plus $38 a night for self-parking and $50 for valet; Waldorf
            Astoria Orlando lists a $50 daily resort charge plus tax, and valet at $60 plus tax per
            vehicle per night; Rosen Centre lists no resort fee, with valet at $53 and
            self-parking at $40 plus tax; and Hard Rock Hotel lists self-parking at $36 and
            overnight valet at $45 plus tax per night per vehicle. Hotels change these amounts, and
            a hotel that does not list a fee may still charge one, so confirm the total on your
            booking.
          </li>
          <li>
            <strong>Theme park tickets are separate from hotel bookings.</strong> Use the
            parks&apos; own official sites for park tickets and rules.
          </li>
          <li>
            <strong>Check how you will get to the parks.</strong> A hotel that is close on a map may
            still need a shuttle, a car or a rideshare, so confirm the transport before you book.
          </li>
          <li>
            <strong>Check the cancellation terms and the check-in time</strong> before you book a
            non-refundable rate.
          </li>
        </ul>
        <p className={styles.links}>
          Keep planning: <Link href="/destination/orlando/best-areas-to-stay">Best areas to stay</Link>{" "}
          · <Link href="/destination/orlando/neighborhood-guide">Neighborhood guide</Link> ·{" "}
          <Link href="/destination/orlando/safety-guide">Orlando safety guide</Link>
        </p>
      </div>
    </section>
  );
}
