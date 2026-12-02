#!/usr/bin/env node
/**
 * Refresh the sample routes on a city's flight page using SerpApi's Google
 * Flights engine. Same method as fetch-nyc-flights-serpapi.mjs, for the other
 * cities. Rewrites the `rows` array of that city's bookflights.json.
 *
 * Usage (from the repo root):
 *   node scripts/fetch-city-flights-serpapi.mjs --city lasvegas --dry-run   # fetch, print, do not write
 *   node scripts/fetch-city-flights-serpapi.mjs --city lasvegas             # fetch and write
 *   Cities: lasvegas, la, orlando
 *
 * Needs SERPAPI_API_KEY (read from .env.local / .env, or the environment).
 *
 * Cost: one SerpApi search per origin, so up to 10 searches per run per city.
 * These come out of your SerpApi plan quota. The site's own SERPAPI_DAILY_LIMIT /
 * SERPAPI_MONTHLY_LIMIT counters live in the database and are NOT touched by
 * this script, so keep the run count in mind.
 *
 * Optional env:
 *   FLIGHTS_DEPARTURE_DATE=YYYY-MM-DD   date to price (default: ~4 weeks out, a Tuesday)
 *   FLIGHTS_MAX_SEARCHES=N              hard cap on searches this run (default: all origins)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DRY_RUN = process.argv.includes("--dry-run");

const CITIES = {
  lasvegas: {
    label: "Las Vegas",
    airports: "LAS",
    json: ["content", "cities", "lasvegas", "bookflights.json"],
    origins: {
      LAX: "Los Angeles (LAX)", SFO: "San Francisco (SFO)", SEA: "Seattle (SEA)", DEN: "Denver (DEN)",
      PHX: "Phoenix (PHX)", DFW: "Dallas (DFW)", ORD: "Chicago (ORD)", ATL: "Atlanta (ATL)",
      JFK: "New York (JFK)", SAN: "San Diego (SAN)",
    },
  },
  la: {
    label: "Los Angeles",
    airports: "LAX,BUR,LGB,ONT,SNA",
    json: ["content", "cities", "losangeles", "booking", "bookflights.json"],
    origins: {
      LAS: "Las Vegas (LAS)", SFO: "San Francisco (SFO)", SEA: "Seattle (SEA)", DEN: "Denver (DEN)",
      PHX: "Phoenix (PHX)", DFW: "Dallas (DFW)", ORD: "Chicago (ORD)", ATL: "Atlanta (ATL)",
      JFK: "New York (JFK)", SLC: "Salt Lake City (SLC)",
    },
  },
  orlando: {
    label: "Orlando",
    airports: "MCO",
    json: ["content", "cities", "orlando", "bookflights.json"],
    origins: {
      ATL: "Atlanta (ATL)", ORD: "Chicago (ORD)", JFK: "New York (JFK)", LGA: "New York (LGA)",
      BOS: "Boston (BOS)", DFW: "Dallas (DFW)", LAS: "Las Vegas (LAS)", LAX: "Los Angeles (LAX)",
      DCA: "Washington (DCA)", CLT: "Charlotte (CLT)",
    },
  },
};
const cityArg = process.argv.includes("--city") ? process.argv[process.argv.indexOf("--city") + 1] : "";
const CITY = CITIES[cityArg];
if (!CITY) {
  console.error(`ERROR: pass --city ${Object.keys(CITIES).join("|")}`);
  process.exit(1);
}
const JSON_PATH = path.join(ROOT, ...CITY.json);

function loadEnv(file) {
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    if (line.trim().startsWith("#")) continue;
    const m = line.match(/^\s*([\w.]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    if (!(m[1] in process.env)) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
}
loadEnv(".env.local");
loadEnv(".env");

const API_KEY = process.env.SERPAPI_API_KEY;
if (!API_KEY) {
  console.error("ERROR: set SERPAPI_API_KEY in .env.local first.");
  process.exit(1);
}

const ORIGINS = CITY.origins;
const MAX_ROWS = 6;
const MIN_ROWS_TO_WRITE = 3; // don't replace the table with a thin one
const MAX_SEARCHES = Number(process.env.FLIGHTS_MAX_SEARCHES) || Object.keys(ORIGINS).length;

function defaultDate() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 28);
  while (d.getUTCDay() !== 2) d.setUTCDate(d.getUTCDate() + 1); // Tuesday
  return d.toISOString().slice(0, 10);
}
const OUTBOUND_DATE = process.env.FLIGHTS_DEPARTURE_DATE || defaultDate();
if (!/^\d{4}-\d{2}-\d{2}$/.test(OUTBOUND_DATE)) {
  console.error("ERROR: FLIGHTS_DEPARTURE_DATE must be YYYY-MM-DD.");
  process.exit(1);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmtDate = (s) => {
  const m = s?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${MONTHS[Number(m[2]) - 1]} ${Number(m[3])}` : "";
};
const fmtTime = (s) => s?.match(/(\d{2}:\d{2})$/)?.[1] ?? "";
const fmtDuration = (mins) =>
  Number.isFinite(mins) ? `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, "0")}m` : "";

// Google Flights has no stable deep-link for a single result, so link to a
// search for the same route and date; Google resolves the query text.
function googleFlightsUrl(origin) {
  const q = `Flights from ${origin} to ${CITY.label} on ${OUTBOUND_DATE} one way`;
  return `https://www.google.com/travel/flights?hl=en&gl=us&curr=USD&q=${encodeURIComponent(q)}`;
}

// Book-now link: Booking.com flight search for the same route and date, wrapped
// in the same CJ affiliate link the hotel pages use (app/lib/hotels.ts), so
// completed flight bookings earn a commission.
const CJ_BOOKING_LINK = "https://www.anrdoezrs.net/click-101909153-17293132?url=";
function bookingUrl(origin, destId) {
  const from = `${origin}.AIRPORT`, to = `${destId}.AIRPORT`;
  const dest = `https://flights.booking.com/flights/${from}-${to}/?type=ONEWAY&adults=1&cabinClass=ECONOMY` +
    `&from=${from}&to=${to}&depart=${OUTBOUND_DATE}&sort=BEST`;
  return CJ_BOOKING_LINK + encodeURIComponent(dest);
}

async function cheapestFor(origin) {
  const params = new URLSearchParams({
    engine: "google_flights",
    departure_id: origin,
    arrival_id: CITY.airports,
    outbound_date: OUTBOUND_DATE,
    type: "2", // one way
    stops: "1", // nonstop only
    currency: "USD",
    hl: "en",
    gl: "us",
    api_key: API_KEY,
  });
  const res = await fetch(`https://serpapi.com/search.json?${params}`, {
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) {
    console.warn(`  ${origin}: HTTP ${res.status}`);
    return null;
  }
  const json = await res.json();
  if (json.error) {
    console.warn(`  ${origin}: ${json.error}`);
    return null;
  }
  const options = [...(json.best_flights ?? []), ...(json.other_flights ?? [])].filter(
    (o) => Number.isFinite(o.price) && o.flights?.length === 1,
  );
  if (!options.length) {
    console.warn(`  ${origin}: no nonstop fares returned`);
    return null;
  }
  options.sort((a, b) => a.price - b.price);
  return { origin, option: options[0] };
}

function buildRow({ origin, option }) {
  const seg = option.flights[0];
  const destId = seg.arrival_airport?.id || CITY.airports.split(",")[0];
  return {
    airline: {
      name: seg.airline || "",
      logo: seg.airline_logo || option.airline_logo || "",
    },
    departure: {
      time: fmtTime(seg.departure_airport?.time),
      date: fmtDate(seg.departure_airport?.time),
      city: ORIGINS[origin],
    },
    arrival: {
      time: fmtTime(seg.arrival_airport?.time),
      city: `${CITY.label} (${destId})`,
    },
    duration: fmtDuration(option.total_duration ?? seg.duration),
    price: `from $${Math.round(option.price)}`,
    buttonText: "Book now",
    buttonUrl: bookingUrl(origin, destId),
  };
}

async function main() {
  const origins = Object.keys(ORIGINS).slice(0, MAX_SEARCHES);
  console.log(`Pricing nonstop one-way fares to ${CITY.label} for ${OUTBOUND_DATE} (${origins.length} searches)...`);
  const found = [];
  for (const origin of origins) {
    try {
      const r = await cheapestFor(origin);
      if (r) {
        console.log(`  ${origin} -> ${CITY.label}: $${Math.round(r.option.price)} (${r.option.flights[0].airline})`);
        found.push(r);
      }
    } catch (e) {
      console.warn(`  ${origin}: ${e.message}`);
    }
  }

  if (found.length < MIN_ROWS_TO_WRITE) {
    console.error(`Only ${found.length} routes returned fares (need ${MIN_ROWS_TO_WRITE}). JSON unchanged.`);
    process.exit(1);
  }

  found.sort((a, b) => a.option.price - b.option.price);
  const rows = found.slice(0, MAX_ROWS).map((r, i) => {
    const row = buildRow(r);
    if (i % 2 === 0) row.highlight = true;
    return row;
  });

  if (DRY_RUN) {
    console.log("\n--dry-run: not writing. Rows would be:\n" + JSON.stringify(rows, null, 2));
    return;
  }

  const data = JSON.parse(fs.readFileSync(JSON_PATH, "utf8"));
  data.rows = rows;
  fs.writeFileSync(JSON_PATH, JSON.stringify(data, null, 2) + "\n");
  console.log(`\nUpdated ${path.relative(ROOT, JSON_PATH)} with ${rows.length} rows.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
