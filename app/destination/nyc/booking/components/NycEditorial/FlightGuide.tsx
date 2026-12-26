import Link from "next/link";
import styles from "./editorial.module.css";
import Byline from "@/app/components/Byline/Byline";

// Checked against official pages on 25 Dec 2026: NYC TLC taxi fare page ($70 JFK flat fare; Newark
// surcharge), jfkairport.com/transportation/airtrain ($8.75), mta.info/guides/airports/jfk
// ($3 subway, $5.25 off-peak LIRR CityTicket, $11.75 / $14 / $16 totals), laguardiaairport.com
// public transport page (Q70 serves Terminals B and C), newarkairport.com public transport and
// taxi pages (NJ Transit about 30 minutes to Midtown, CoachUSA express bus about 50 minutes, zoned
// taxi fares), portauthoritybuilds.com AirTrain page (current AirTrain keeps operating; replacement
// service expected 2030). Removed because not confirmed: the LIRR 20-minute time, M60 SBS terminals,
// PATH to the World Trade Center, JFK redevelopment, Q70 and AirTrain overnight service, and
// "most flights are domestic" at LaGuardia.
export default function FlightGuide() {
  return (
    <section className={styles.wrap} aria-labelledby="nyc-airports-heading">
      <h2 id="nyc-airports-heading">Flying to New York: which airport fits your trip</h2>
      <Byline updated="November 2026" />
      <p className={styles.lead}>
        New York&apos;s three principal airports, JFK, LaGuardia and Newark, serve different parts of
        the region well. The cheapest fare is not always the cheapest or easiest trip overall, so
        compare the flight with the time, cost and number of transfers between the airport and your
        hotel.
      </p>

      <div className={styles.cards}>
        <article className={styles.card}>
          <span className={styles.tag}>Queens</span>
          <h3>JFK</h3>
          <p>
            A major international gateway, and often a strong choice for Lower Manhattan and many
            parts of Brooklyn. The AirTrain connects the terminals with Jamaica Station (Long Island
            Rail Road and subway) and Howard Beach–JFK Airport. Travel between terminals is free, and
            the one-way fare to or from Jamaica or Howard Beach is $8.75.
          </p>
          <p>
            For Midtown, one option is the LIRR from Jamaica to Penn Station or Grand Central
            Madison. The MTA lists the subway route at $11.75 in total including the AirTrain, and
            the LIRR route at $14 or $16 depending on peak hours (checked December 25, 2026), so the
            subway costs less.
          </p>
          <p>
            Yellow taxis between JFK and Manhattan charge a flat base fare of $70, with surcharges,
            tolls and tip added. Check the airport&apos;s alerts for roadway and pickup advisories
            before you travel.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>Queens</span>
          <h3>LaGuardia (LGA)</h3>
          <p>
            Often the most convenient airport for the Upper East Side, Midtown East, Astoria and parts
            of northern Manhattan, and it can work well for the Upper West Side. There is no direct
            rail station.
          </p>
          <p>
            The free Q70 LGA Link Bus serves Terminals B and C and connects with the subway at
            Jackson Heights–Roosevelt Av. LaGuardia&apos;s own page says five bus routes serve the
            airport, with MTA bus stops outside each terminal, and that the Long Island Rail Road&apos;s
            Woodside stop is among its connections.
          </p>
          <p>
            Taxi and rideshare times vary sharply with traffic, so avoid relying on a fixed estimate.
          </p>
        </article>
        <article className={styles.card}>
          <span className={styles.tag}>New Jersey</span>
          <h3>Newark Liberty (EWR)</h3>
          <p>
            A strong option for Midtown West, especially around Penn Station. Take the AirTrain from
            your terminal to Newark Airport station, then NJ Transit toward New York. The airport
            lists the trip to Midtown Manhattan at about 30 minutes, and it also lists Amtrak among its
            rail options. Check NJ Transit and the airport&apos;s public transport page for the current fare.
          </p>
          <p>
            The Port Authority is building a replacement AirTrain (construction began in October
            2025, with passenger service expected in 2030), and the current AirTrain keeps operating
            until then, so check the airport&apos;s service alerts before you travel. The Newark
            Airport Express bus serves Port Authority, Bryant Park and Grand Central; the airport
            lists about 50 minutes, so allow more in traffic.
          </p>
          <p>
            The airport also lists PATH connections, including to Journal Square and 33rd Street.
            Check the airport&apos;s public transport page for the current route and fare.
          </p>
          <p>
            Taxi pricing differs by direction. From Newark Airport, taxis use zoned fares to Manhattan
            plus tolls, fees and tip, as the airport&apos;s taxi page lists them. A New York yellow taxi
            heading to Newark uses the meter plus a $20 Newark surcharge and tolls, per the NYC Taxi
            and Limousine Commission.
          </p>
        </article>
      </div>

      <div className={styles.block}>
        <h3>Matching the airport to your stay</h3>
        <ul className={styles.list}>
          <li>
            <strong>Midtown West, Penn Station and western Chelsea:</strong> compare Newark, with its
            NJ Transit rail link toward Midtown, and JFK, with its LIRR connection through Jamaica.
          </li>
          <li>
            <strong>Midtown East, the Upper East Side and Astoria:</strong> LaGuardia is often the
            easiest.
          </li>
          <li>
            <strong>Upper West Side:</strong> LaGuardia is worth considering; check the bus and
            subway connections from the airport to your hotel.
          </li>
          <li>
            <strong>Lower Manhattan:</strong> JFK is often strong. Newark can be competitive depending
            on your hotel.
          </li>
          <li>
            <strong>Brooklyn:</strong> JFK works well for many neighborhoods, but LaGuardia can be
            competitive for northwestern Brooklyn.
          </li>
          <li>
            <strong>Long Island City:</strong> LaGuardia is often convenient, but check the nearest
            subway station to your hotel.
          </li>
        </ul>
        <p>
          These are rules of thumb, not absolutes. The nearest subway or rail station to your hotel
          can matter more than the borough name.
        </p>
        <p className={styles.links}>
          Not sure where to stay yet? See our <Link href="/destination/nyc/best-areas-to-stay">best areas to stay in NYC</Link>.
        </p>
      </div>

      <div className={styles.block}>
        <h3>Midtown&apos;s rail crossroads: the 34th Street area</h3>
        <p>
          Penn Station, between Seventh and Eighth Avenues around 32nd to 34th Streets, is where Long
          Island Rail Road and NJ Transit trains arrive, along with Amtrak, and it connects to several
          subway lines. PATH&apos;s 33rd Street station, which serves Hoboken and Journal Square, is on
          Sixth Avenue near Herald Square, a short walk east of Penn Station. They are separate
          stations, so expect a walk at street level rather than an indoor connection.
        </p>
        <p>
          That makes the area around 34th Street a convenient base if you arrive by train from JFK or
          Newark, or plan day trips to Hoboken and Jersey City.
        </p>
      </div>

      <aside className={styles.experience} aria-labelledby="nyc-experience-heading">
        <h3 id="nyc-experience-heading">Our experience: JFK to Midtown by AirTrain and LIRR</h3>
        <p>
          When we flew into JFK in July 2026, we took the AirTrain to Jamaica, the Long Island Rail Road
          from Jamaica to Penn Station, and then the subway on into Midtown. The whole trip took
          about an hour and cost $17 per person.
        </p>
        <ul className={styles.list}>
          <li>AirTrain, JFK to Jamaica: $8.75</li>
          <li>LIRR, Jamaica to Penn Station: $5.25 (off-peak weekend fare)</li>
          <li>Subway: $3</li>
        </ul>
        <p>These were the fares then; the MTA and the airports list current ones.</p>
        <p>
          The two trickiest parts were finding the AirTrain entrance at the airport and finding the
          right subway station once we reached Penn Station.
        </p>
        <p>
          <strong>Our tip:</strong> leave extra time to find your way, especially if it is your first
          visit to New York.
        </p>
      </aside>

      <div className={styles.block}>
        <h3>Booking and late-night tips</h3>
        <ul className={styles.list}>
          <li>
            When your flight-search site supports it, compare the whole New York metropolitan area
            rather than only one airport. Then add the transfer fare, time and number of changes
            before deciding.
          </li>
          <li>
            Check the airport&apos;s service alerts before a late arrival, because maintenance or
            construction can change AirTrain and bus service. After midnight a taxi may be simpler,
            and it is worth confirming your hotel&apos;s late check-in.
          </li>
          <li>
            Leave a buffer around your arrival and departure. Weather, congestion, construction and
            transit disruptions can all affect airport transfers, and construction of the replacement
            Newark AirTrain is under way.
          </li>
        </ul>
        <p className={styles.links}>
          Once you land: <Link href="/destination/nyc/nyc-subway-map">NYC subway map</Link> ·{" "}
          <Link href="/destination/nyc/is-nyc-safe-at-night">Is NYC safe at night?</Link>
        </p>
      </div>
    </section>
  );
}
