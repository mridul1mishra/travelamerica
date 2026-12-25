# Onboarding emails

Every new member gets these three, starting when their member row is
created. O0 is one email for everyone; O1 and O2 have a shared shell and a city block. The city comes from
the sign-up page (the guide box source must include the city, see the plan);
if it is not known, the "City not known" block is used.

---

## O0 · Welcome (service email)

**Tags:** onboarding · sent within seconds of the member entering their email code · replaces today's welcome email
**Sent to:** every new member, one version for all cities. It delivers the travel guide the registration page promises, so no marketing consent is needed.
**Never sent again:** "Email it to me" in a guide box sends only that guide, not O0.

**Subject:** Welcome to Travels Americas: your travel guide is inside
**Preview:** Your free planning guide, and what your account unlocks.

**Body:**

Hi {{first_name}},

Welcome to Travels Americas, and thanks for joining. Here's the travel guide we promised.

**[Open your free planning guide]** → `/email/guide/{{email_token}}`

Inside: where to stay, getting around and staying safe in New York, Los Angeles, Orlando and Las Vegas, all in one guide, with a PDF to save for offline use.

**Who we are:** independent, practical travel guides for those four cities. No hype, and we check facts like fares and fees against official sources.

**What your free account gets you:**

- **Hotel ratings and live prices** on every hotel page, for members only.
- **Tips timed to your trip.** Tell us your dates and we'll send the right guide at the right moment.
- **You're in control.** Change your city, your dates or how often we email, any time.

Questions about your trip? Just reply. We read every one.

**Profile question (stage 1a):** **Which city are you planning?** [New York] → `/email/answer/city/{{email_token}}/nyc` · [Los Angeles] → `/email/answer/city/{{email_token}}/la` · [Orlando] → `/email/answer/city/{{email_token}}/orlando` · [Las Vegas] → `/email/answer/city/{{email_token}}/lasvegas` · [Not sure yet] → `/email/answer/city/{{email_token}}/not-sure`
*Small text:* One click, and every email after this one is about your trip.

**Notes for the build:**
- If the sign-up page belongs to a city, that city's chip is shown first. Nothing else in the email changes by city.
- Chip links are written next to each chip above. Same token as the guide link (one token per email). The answer page ignores the expiry, saves the city for the member and redirects to that city's page.
- The guide button opens `/email/guide/{{email_token}}`: the member's personal link, valid for 30 days (see "Email links and tokens" in the plan). The page does not exist yet.
- The email does not mention the 30-day limit. An expired link explains it on the page itself and sends the member to sign in, then to `/profile/guide`.
- The button says "Open" rather than "Download" because it opens a page; the PDF download is on that page.
- Mainly text, no images and no affiliate links, to keep the first email light for inbox placement.

---

## O1 · Your city's top picks (day 2)

**Tags:** onboarding · day 2 · marketing email
**Changed Nov 30, 2026:** picks rechecked against the planning guide and official sources; guide link added; "City not known" links now record the city; facts to recheck added.

### City known (one version per city)

**Subject (NYC):** 3 things first-time NYC visitors get right
**Subject (LA):** 3 things that make a first LA trip easier
**Subject (Orlando):** 3 things that make an Orlando trip easier
**Subject (Las Vegas):** 3 things first-time Vegas visitors get right
**Preview:** Where to stay, how to get around, and what to book before you go.

**Body (shell):**

Hi {{first_name}},

If you only read three things before your {{city}} trip, make it these:

{{three picks for the city}}

Your planning guide has the rest, from airport transfers to staying safe: **[Open your planning guide]** → `/email/guide/{{email_token}}`

Questions about your trip? Just reply.

**Picks by city:**

| City | 1. Where to stay | 2. Getting around | 3. Book ahead |
| --- | --- | --- | --- |
| NYC | Stay a few minutes' walk from a subway line you'll use every day. A cheaper room far from the subway usually costs you more in time than it saves. → `/destination/nyc/best-areas-to-stay` | The subway runs around the clock. Tap the same contactless card or phone every ride, and you'll never pay more than $35 in a week. → `/destination/nyc/subway-safety-guide` | Statue of Liberty ferries, Broadway shows and timed-entry observation decks sell out on busy dates. → `/destination/nyc/tours-and-tickets` |
| LA | Stay where you'll spend most of your days. LA is a set of separate centers, and crossing between them can take much of a day. → `/destination/la/best-areas-to-stay` | Metro rail is quick between Downtown, Hollywood, Universal and Santa Monica, and a tap caps at $5 a day. For beaches and day trips, a car is easier. → `/destination/la/la-metro-map` | Studio tours run at set times, and popular dates fill up, especially on weekends and in summer. → `/destination/la/tours-and-tickets` |
| Orlando | Stay close to the parks you'll visit most; driving between the Disney and Universal areas eats into park time. → `/destination/orlando/best-areas-to-stay` | If you rent a car, ask how tolls are billed before you drive off. The main roads from the airport are toll roads, and billing by plate costs more. → `/destination/orlando/getting-to-orlando` | Park tickets cost more on busy dates, and character dining and popular restaurants fill up early in school holidays. → `/destination/orlando/tours-and-tickets` |
| Las Vegas | Compare the total price of each night, including resort fee and parking, not the headline room rate. → `/destination/lasvegas/best-areas-to-stay` | The Strip is longer than it looks. The Deuce bus runs 24 hours and the Monorail runs along the east side, so plan rides, not long walks. → `/destination/lasvegas/strip-transportation-map` | Popular shows sell out, especially on Friday and Saturday nights. → `/destination/lasvegas/tours-and-tickets` |

**Notes for the build:**
- `{{city}}` is written as New York, Los Angeles, Orlando or Las Vegas in the opening line.
- The guide link uses this email's own token (new 30-day link). Members whose link has expired are sent to sign in, then `/profile/guide`.
- Each pick is one short paragraph followed by its link, labeled with the page name (e.g. "Best areas to stay in NYC").
- The profile question below is the shared "Trip dates" block, so the build must not add that block a second time.

**Linked pages fixed Nov 30, 2026** (not yet deployed; they must be live before O1 is sent):
- `/destination/nyc/subway-safety-guide`: MetroCard references replaced with tap-to-pay, the $3 fare and the $35 weekly cap.
- `/destination/orlando/getting-to-orlando`: rideshare levels, rental car pick-up locations, LYNX stops and toll billing corrected to match MCO and CFX.

**Facts to recheck before sending:**
- NYC: $35 weekly cap with tap-to-pay (mta.info/fares-tolls/subway-bus).
- LA: Metro $5 daily cap (metro.net/riding/fares).
- Orlando: Central Florida Expressway Pay By Plate is double the E-PASS rate (cfxway.com).
- Las Vegas: Deuce runs 24 hours (rtcsnv.com).

### City not known

**Subject:** NYC, LA, Orlando or Vegas: which trip fits you?
**Preview:** A 30-second guide to what each city does best.

**Body:**

Hi {{first_name}},

Still deciding where to go? Here's what each city does best:

- **New York**: walkable neighborhoods, museums, food and shows, no car needed. → `/email/answer/city/{{email_token}}/nyc`
- **Los Angeles**: beaches, studios and food, best with a plan for getting around. → `/email/answer/city/{{email_token}}/la`
- **Orlando**: theme parks, pools and family trips; easiest with a car or a hotel that runs park transport. → `/email/answer/city/{{email_token}}/orlando`
- **Las Vegas**: shows, dining and day trips to the desert parks. → `/email/answer/city/{{email_token}}/lasvegas`

Tap the one you're leaning toward and we'll tailor what we send.

Your planning guide covers all four: **[Open your planning guide]** → `/email/guide/{{email_token}}`

Questions about your trip? Just reply.

**Notes for the build:**
- The city links are answer links, as in O0: they save the city and redirect to that city's page (`/destination/nyc` etc.).

### Profile question

**When's your trip?** (ladder stage 1b) [Pick my dates] → `/email/answer/dates/{{email_token}}` · [Not decided yet] → `/email/answer/dates/{{email_token}}/not-decided`
*Small text:* We'll time hotel prices and pre-trip tips to your dates.
(City not known: the city links above act as the question; dates are asked next time.)

---

## O2 · Planning for who's coming (day 5)

**Tags:** onboarding · day 5 · marketing email
**Changed Nov 30, 2026:** the account benefits moved into O0, so O2 now helps members plan for their group and asks who's going.
**Changed Nov 30, 2026 (review):** every link now says what the page covers; families and couples get a route in every city (no family guide exists, and couples guides exist only for NYC); Orlando leads with families; subjects only promise guides that exist; answer links added to the question.
**Content gap:** there is no family guide yet for any city, and no couples guide outside NYC. Families (and couples outside NYC) get the city's best-areas and things-to-do guides until those exist.

**Notes for the build:**
- Link labels are the page names in brackets; the text after the dash is shown after the link.
- O2 asks "Who's going?", so the shared "Trip dates" block must not be added to it (one question per email).
- No prices or other changeable facts, so nothing to recheck in the email itself.

**Linked pages fixed Nov 30, 2026** (not yet deployed; they must be live before O2 is sent):
- `/destination/lasvegas/solo-trip-to-lasvegas`: "$35-50" resort fee claims (page, FAQ and info cards) replaced with "varies by resort" and the May 2025 total-price rule; Monorail fares updated to $6.25 a ride and $15.50 a day; Monorail coverage corrected (it does serve Caesars Palace).
- `/destination/lasvegas/group-travel`: resort fee claims (page, FAQ and search data) and Monorail fares updated; the Monorail is no longer called the "cheapest" option.
- `/destination/lasvegas/lasvegas-female-solo-travel-guide`: "the Stratosphere" changed to The STRAT.

### New York

**Subject:** Planning New York solo, as a couple or with a group?
**Preview:** Guides written for how you travel, and a quick question.

**Body:**

Hi {{first_name}},

The best New York plan depends on who's coming. We've written guides for how you travel:

- **[Solo trip to NYC]** → `/destination/nyc/solo-trip-to-nyc` — where to stay, riding the subway safely, budget tips and things to do alone
- **[NYC female solo travel guide]** → `/destination/nyc/nyc-female-solo-travel-guide` — where to stay, subway-at-night decisions and late returns
- **[NYC for couples]** → `/destination/nyc/couple-travel` — three days of walks, food, skyline views and a show
- **[NYC for groups]** → `/destination/nyc/group-travel` — a 3-day plan, landmarks and dining that work for groups

Traveling with kids? Start with [Best areas to stay in NYC] → `/destination/nyc/best-areas-to-stay` and [Things to do in NYC] → `/destination/nyc/things-to-do`.

Tell us who's going and we'll suggest hotels and tips that suit how you travel.

Questions about your trip? Just reply.

### Los Angeles

**Subject:** Planning Los Angeles solo or with a group?
**Preview:** Guides written for how you travel, and a quick question.

**Body:**

Hi {{first_name}},

The best Los Angeles plan depends on who's coming. We've written guides for how you travel:

- **[Solo trip to LA]** → `/destination/la/solo-trip-to-la` — when to go, where to stay, getting around and staying safe
- **[LA female solo travel guide]** → `/destination/la/la-female-solo-travel-guide` — neighborhoods, eating alone, nights out and getting around
- **[LA for groups]** → `/destination/la/group-travel` — group hotels, activities, getting around and splitting costs

Coming as a couple or with kids? Start with [Best areas to stay in LA] → `/destination/la/best-areas-to-stay` and [Things to do in LA] → `/destination/la/things-to-do`.

Tell us who's going and we'll suggest hotels and tips that suit how you travel.

Questions about your trip? Just reply.

### Orlando

**Subject:** Planning Orlando with family, friends or on your own?
**Preview:** Guides written for how you travel, and a quick question.

**Body:**

Hi {{first_name}},

The best Orlando plan depends on who's coming.

Traveling with kids? Start with [Best areas to stay in Orlando] → `/destination/orlando/best-areas-to-stay` (on-site perks, value hotels near the parks and vacation homes) and [Things to do in Orlando] → `/destination/orlando/things-to-do`.

We've also written guides for:

- **[Orlando for groups]** → `/destination/orlando/group-travel` — group hotels, park ticket strategies, getting around and splitting costs
- **[Solo trip to Orlando]** → `/destination/orlando/solo-trip-to-orlando` — when to go, where to stay and the parks on your own
- **[Orlando female solo travel guide]** → `/destination/orlando/orlando-female-solo-travel-guide` — safer areas, solo park tips, nights out and getting around

Tell us who's going and we'll suggest hotels and tips that suit how you travel.

Questions about your trip? Just reply.

### Las Vegas

**Subject:** Planning Las Vegas solo or with a group?
**Preview:** Guides written for how you travel, and a quick question.

**Body:**

Hi {{first_name}},

The best Las Vegas plan depends on who's coming. We've written guides for how you travel:

- **[Solo trip to Las Vegas]** → `/destination/lasvegas/solo-trip-to-lasvegas` — when to go, where to stay, getting around and staying safe
- **[Las Vegas female solo travel guide]** → `/destination/lasvegas/lasvegas-female-solo-travel-guide` — safer areas, nights out, casino tips and getting around
- **[Las Vegas for groups]** → `/destination/lasvegas/group-travel` — group hotels, activities, bachelor and bachelorette trips, and Strip logistics

Coming as a couple? Start with [Best areas to stay in Las Vegas] → `/destination/lasvegas/best-areas-to-stay` and [Things to do in Las Vegas] → `/destination/lasvegas/things-to-do`.

Tell us who's going and we'll suggest hotels and tips that suit how you travel.

Questions about your trip? Just reply.

### Profile question (all versions)

**Who's going?** (ladder stage 2) [Just me] → `/email/answer/party/{{email_token}}/solo` · [Couple] → `/email/answer/party/{{email_token}}/couple` · [Family with kids] → `/email/answer/party/{{email_token}}/family` · [Group of friends] → `/email/answer/party/{{email_token}}/friends`
*Small text:* We'll suggest hotels and tips that suit how you travel.
(Answer links work like the city links in O0: they save the answer and redirect to the matching guide for the member's city.)
