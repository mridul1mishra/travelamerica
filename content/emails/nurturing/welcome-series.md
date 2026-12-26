# Welcome series: emails 2 to 4 (draft for approval, Dec 26, 2026)

New members get four emails in their first 9 days: the welcome email (O0), then emails 2, 3 and 4.
After email 4 they move to the monthly four-city email.

**Timing:** email 2 on day 2, email 3 on day 5, email 4 on day 9 after the welcome email.

**Which version:** each email has two versions, picked by whether the member clicked any link in the
email before it (recorded as email_click; opens are not used):
- **Plain (W2, W3, W4):** didn't click. Short, all four cities equally, and the subject and preview carry
  the tip on their own, because most of these members only see the inbox line.
- **"a" (W2a, W3a, W4a):** clicked. Leads with their city, goes one step deeper and asks one question.
  Their city is the one they picked in a city question, else the city of the links they clicked most,
  else their sign-up page's city. With no city signal at all they get the "City not known" version.

**Journey:** email 2 helps choose (what each city does best), email 3 is where to stay (hotels), and
email 4 is what to book ahead (tickets and tours), so the series moves from dreaming to booking.

**Questions asked:** one per email, only in "a" versions and W4: trip dates (W2a, W4), hotel budget (W3a),
who's going (W4a), or the city question when the city isn't known.

**Built from approved content:** the city tips are the O1 picks (rechecked Nov 30 and Dec 26, 2026).
These emails replace O1 and O2 for new members.

**Facts to recheck before sending:**
- NYC: $35 weekly cap with tap-to-pay (mta.info).
- LA: Metro $5 daily cap (metro.net).
- Orlando: Central Florida Expressway Pay By Plate costs more than E-PASS (cfxway.com).
- Las Vegas: Deuce runs 24 hours (rtcsnv.com).

---

## W2 · Which trip fits you? (day 2, didn't click the welcome email)

**Subject:** NYC, LA, Orlando or Vegas: which trip fits you?
**Preview:** A 30-second guide to what each city does best.

**Body:**

Hi {{first_name}},

Still deciding? Here's what each city does best:

- **New York**: walkable neighborhoods, museums, food and shows, no car needed. → `/email/answer/city/{{email_token}}/nyc`
- **Los Angeles**: beaches, studios and food, best with a plan for getting around. → `/email/answer/city/{{email_token}}/la`
- **Orlando**: theme parks, pools and family trips; easiest with a car or a hotel that runs park transport. → `/email/answer/city/{{email_token}}/orlando`
- **Las Vegas**: shows, dining and day trips to the desert parks. → `/email/answer/city/{{email_token}}/lasvegas`

Tap the one you're leaning toward and we'll lead with it next time.

Your planning guide covers all four cities: **[Open your planning guide]** → `/email/guide/{{email_token}}`

Questions about your trip? Just reply.

---

## W2a · Your city's top 3 (day 2, clicked the welcome email)

### New York

**Subject:** 3 things first-time NYC visitors get right
**Preview:** Where to stay, how to get around, and what to book before you go.

**Body:**

Hi {{first_name}},

If you only read three things before your New York trip, make it these:

- **Where to stay:** Stay a few minutes' walk from a subway line you'll use every day. A cheaper room far from the subway usually costs you more in time than it saves. → `/destination/nyc/best-areas-to-stay`
- **Getting around:** The subway runs around the clock. Tap the same contactless card or phone every ride, and you'll never pay more than $35 in a week. → `/destination/nyc/subway-safety-guide`
- **Book ahead:** Statue of Liberty ferries, Broadway shows and timed-entry observation decks sell out on busy dates. → `/destination/nyc/tours-and-tickets`

**Also planning another city?**

- **Los Angeles**: beaches, studios and food, best with a plan for getting around. → `/destination/la`
- **Orlando**: theme parks, pools and family trips; easiest with a car or a hotel that runs park transport. → `/destination/orlando`
- **Las Vegas**: shows, dining and day trips to the desert parks. → `/destination/lasvegas`

Your planning guide covers all four cities: **[Open your planning guide]** → `/email/guide/{{email_token}}`

Questions about your trip? Just reply.

**Profile question:** **When's your trip?** [Pick my dates] → `/email/answer/dates/{{email_token}}` · [Not decided yet] → `/email/answer/dates/{{email_token}}/not-decided`
*Small text:* We'll time hotel prices and pre-trip tips to your dates.

### Los Angeles

**Subject:** 3 things that make a first LA trip easier
**Preview:** Where to stay, how to get around, and what to book before you go.

**Body:**

Hi {{first_name}},

If you only read three things before your Los Angeles trip, make it these:

- **Where to stay:** Stay where you'll spend most of your days. LA is a set of separate centers, and crossing between them can take much of a day. → `/destination/la/best-areas-to-stay`
- **Getting around:** Metro rail is quick between Downtown, Hollywood, Universal and Santa Monica, and a tap caps at $5 a day. For beaches and day trips, a car is easier. → `/destination/la/la-metro-map`
- **Book ahead:** Studio tours run at set times, and popular dates fill up, especially on weekends and in summer. → `/destination/la/tours-and-tickets`

**Also planning another city?**

- **New York**: walkable neighborhoods, museums, food and shows, no car needed. → `/destination/nyc`
- **Orlando**: theme parks, pools and family trips; easiest with a car or a hotel that runs park transport. → `/destination/orlando`
- **Las Vegas**: shows, dining and day trips to the desert parks. → `/destination/lasvegas`

Your planning guide covers all four cities: **[Open your planning guide]** → `/email/guide/{{email_token}}`

Questions about your trip? Just reply.

**Profile question:** **When's your trip?** [Pick my dates] → `/email/answer/dates/{{email_token}}` · [Not decided yet] → `/email/answer/dates/{{email_token}}/not-decided`
*Small text:* We'll time hotel prices and pre-trip tips to your dates.

### Orlando

**Subject:** 3 things that make an Orlando trip easier
**Preview:** Where to stay, how to get around, and what to book before you go.

**Body:**

Hi {{first_name}},

If you only read three things before your Orlando trip, make it these:

- **Where to stay:** Stay close to the parks you'll visit most; driving between the Disney and Universal areas eats into park time. → `/destination/orlando/best-areas-to-stay`
- **Getting around:** If you rent a car, ask how tolls are billed before you drive off. The main roads from the airport are toll roads, and billing by plate costs more. → `/destination/orlando/getting-to-orlando`
- **Book ahead:** Park tickets cost more on busy dates, and character dining and popular restaurants fill up early in school holidays. → `/destination/orlando/tours-and-tickets`

**Also planning another city?**

- **New York**: walkable neighborhoods, museums, food and shows, no car needed. → `/destination/nyc`
- **Los Angeles**: beaches, studios and food, best with a plan for getting around. → `/destination/la`
- **Las Vegas**: shows, dining and day trips to the desert parks. → `/destination/lasvegas`

Your planning guide covers all four cities: **[Open your planning guide]** → `/email/guide/{{email_token}}`

Questions about your trip? Just reply.

**Profile question:** **When's your trip?** [Pick my dates] → `/email/answer/dates/{{email_token}}` · [Not decided yet] → `/email/answer/dates/{{email_token}}/not-decided`
*Small text:* We'll time hotel prices and pre-trip tips to your dates.

### Las Vegas

**Subject:** 3 things first-time Vegas visitors get right
**Preview:** Where to stay, how to get around, and what to book before you go.

**Body:**

Hi {{first_name}},

If you only read three things before your Las Vegas trip, make it these:

- **Where to stay:** Compare the total price of each night, including resort fee and parking, not the headline room rate. → `/destination/lasvegas/best-areas-to-stay`
- **Getting around:** The Strip is longer than it looks. The Deuce bus runs 24 hours and the Monorail runs along the east side, so plan rides, not long walks. → `/destination/lasvegas/strip-transportation-map`
- **Book ahead:** Popular shows sell out, especially on Friday and Saturday nights. → `/destination/lasvegas/tours-and-tickets`

**Also planning another city?**

- **New York**: walkable neighborhoods, museums, food and shows, no car needed. → `/destination/nyc`
- **Los Angeles**: beaches, studios and food, best with a plan for getting around. → `/destination/la`
- **Orlando**: theme parks, pools and family trips; easiest with a car or a hotel that runs park transport. → `/destination/orlando`

Your planning guide covers all four cities: **[Open your planning guide]** → `/email/guide/{{email_token}}`

Questions about your trip? Just reply.

**Profile question:** **When's your trip?** [Pick my dates] → `/email/answer/dates/{{email_token}}` · [Not decided yet] → `/email/answer/dates/{{email_token}}/not-decided`
*Small text:* We'll time hotel prices and pre-trip tips to your dates.

### City not known

**Subject:** One smart tip for each of our 4 cities
**Preview:** The mistake first-timers make in NYC, LA, Orlando and Vegas.

**Body:**

Hi {{first_name}},

One tip for each city, the one first-timers most often get wrong:

- **New York**: Stay near a subway line you'll use daily; it saves more than a cheaper room. → `/destination/nyc/best-areas-to-stay`
- **Los Angeles**: Stay where you'll spend most days; crossing town can take hours. → `/destination/la/best-areas-to-stay`
- **Orlando**: Stay close to the parks you'll visit most. → `/destination/orlando/best-areas-to-stay`
- **Las Vegas**: Compare the total nightly price, resort fee and parking included. → `/destination/lasvegas/best-areas-to-stay`

Your planning guide covers all four cities: **[Open your planning guide]** → `/email/guide/{{email_token}}`

Questions about your trip? Just reply.

**Profile question:** **Which city are you planning?** [New York] → `/email/answer/city/{{email_token}}/nyc` · [Los Angeles] → `/email/answer/city/{{email_token}}/la` · [Orlando] → `/email/answer/city/{{email_token}}/orlando` · [Las Vegas] → `/email/answer/city/{{email_token}}/lasvegas` · [Not sure yet] → `/email/answer/city/{{email_token}}/not-sure`
*Small text:* One click, and we'll lead with your city.

---

## W3 · Where to stay (day 5, didn't click email 2)

**Subject:** Where to stay in NYC, LA, Orlando and Vegas
**Preview:** In every city, the right area saves more than a cheaper room.

**Body:**

Hi {{first_name}},

The biggest planning decision is where you stay. One rule for each city:

- **New York**: Stay near a subway line you'll use daily; it saves more than a cheaper room. → `/destination/nyc/best-areas-to-stay`
- **Los Angeles**: Stay where you'll spend most days; crossing town can take hours. → `/destination/la/best-areas-to-stay`
- **Orlando**: Stay close to the parks you'll visit most. → `/destination/orlando/best-areas-to-stay`
- **Las Vegas**: Compare the total nightly price, resort fee and parking included. → `/destination/lasvegas/best-areas-to-stay`

As a member, you see hotel ratings and live prices on every hotel page.

Questions about your trip? Just reply.

---

## W3a · Where to stay in your city (day 5, clicked email 2)

### New York

**Subject:** Where to stay in NYC: pick the area first
**Preview:** Then compare hotel ratings and live member prices there.

**Body:**

Hi {{first_name}},

Stay a few minutes' walk from a subway line you'll use every day. A cheaper room far from the subway usually costs you more in time than it saves.

1. **Pick your area:** compare neighborhoods side by side. → `/destination/nyc/best-areas-to-stay`
2. **Compare hotels:** ratings and live prices, for members only. → `/destination/nyc/hotel`

**Also planning another city?**

- **Los Angeles**: Stay where you'll spend most days; crossing town can take hours. → `/destination/la/best-areas-to-stay`
- **Orlando**: Stay close to the parks you'll visit most. → `/destination/orlando/best-areas-to-stay`
- **Las Vegas**: Compare the total nightly price, resort fee and parking included. → `/destination/lasvegas/best-areas-to-stay`

Questions about your trip? Just reply.

**Profile question:** **What's your nightly hotel budget?** [Under $150] · [$150–250] · [$250–400] · [$400+]
*Small text:* We'll show hotels in your range first.

### Los Angeles

**Subject:** Where to stay in LA: pick the area first
**Preview:** Then compare hotel ratings and live member prices there.

**Body:**

Hi {{first_name}},

Stay where you'll spend most of your days. LA is a set of separate centers, and crossing between them can take much of a day.

1. **Pick your area:** compare neighborhoods side by side. → `/destination/la/best-areas-to-stay`
2. **Compare hotels:** ratings and live prices, for members only. → `/destination/la/hotel`

**Also planning another city?**

- **New York**: Stay near a subway line you'll use daily; it saves more than a cheaper room. → `/destination/nyc/best-areas-to-stay`
- **Orlando**: Stay close to the parks you'll visit most. → `/destination/orlando/best-areas-to-stay`
- **Las Vegas**: Compare the total nightly price, resort fee and parking included. → `/destination/lasvegas/best-areas-to-stay`

Questions about your trip? Just reply.

**Profile question:** **What's your nightly hotel budget?** [Under $150] · [$150–250] · [$250–400] · [$400+]
*Small text:* We'll show hotels in your range first.

### Orlando

**Subject:** Where to stay in Orlando: pick the area first
**Preview:** Then compare hotel ratings and live member prices there.

**Body:**

Hi {{first_name}},

Stay close to the parks you'll visit most; driving between the Disney and Universal areas eats into park time.

1. **Pick your area:** compare neighborhoods side by side. → `/destination/orlando/best-areas-to-stay`
2. **Compare hotels:** ratings and live prices, for members only. → `/destination/orlando/hotel`

**Also planning another city?**

- **New York**: Stay near a subway line you'll use daily; it saves more than a cheaper room. → `/destination/nyc/best-areas-to-stay`
- **Los Angeles**: Stay where you'll spend most days; crossing town can take hours. → `/destination/la/best-areas-to-stay`
- **Las Vegas**: Compare the total nightly price, resort fee and parking included. → `/destination/lasvegas/best-areas-to-stay`

Questions about your trip? Just reply.

**Profile question:** **What's your nightly hotel budget?** [Under $150] · [$150–250] · [$250–400] · [$400+]
*Small text:* We'll show hotels in your range first.

### Las Vegas

**Subject:** Where to stay in Vegas: pick the area first
**Preview:** Then compare hotel ratings and live member prices there.

**Body:**

Hi {{first_name}},

Compare the total price of each night, including resort fee and parking, not the headline room rate.

1. **Pick your area:** compare neighborhoods side by side. → `/destination/lasvegas/best-areas-to-stay`
2. **Compare hotels:** ratings and live prices, for members only. → `/destination/lasvegas/hotel`

**Also planning another city?**

- **New York**: Stay near a subway line you'll use daily; it saves more than a cheaper room. → `/destination/nyc/best-areas-to-stay`
- **Los Angeles**: Stay where you'll spend most days; crossing town can take hours. → `/destination/la/best-areas-to-stay`
- **Orlando**: Stay close to the parks you'll visit most. → `/destination/orlando/best-areas-to-stay`

Questions about your trip? Just reply.

**Profile question:** **What's your nightly hotel budget?** [Under $150] · [$150–250] · [$250–400] · [$400+]
*Small text:* We'll show hotels in your range first.

### City not known

**Subject:** Where to stay in NYC, LA, Orlando and Vegas
**Preview:** In every city, the right area saves more than a cheaper room.

**Body:**

Hi {{first_name}},

One rule for each city, and the hotels to compare once you've picked your area:

- **New York**: Stay near a subway line you'll use daily; it saves more than a cheaper room. → `/destination/nyc/best-areas-to-stay` · Hotels with live member prices → `/destination/nyc/hotel`
- **Los Angeles**: Stay where you'll spend most days; crossing town can take hours. → `/destination/la/best-areas-to-stay` · Hotels with live member prices → `/destination/la/hotel`
- **Orlando**: Stay close to the parks you'll visit most. → `/destination/orlando/best-areas-to-stay` · Hotels with live member prices → `/destination/orlando/hotel`
- **Las Vegas**: Compare the total nightly price, resort fee and parking included. → `/destination/lasvegas/best-areas-to-stay` · Hotels with live member prices → `/destination/lasvegas/hotel`

Questions about your trip? Just reply.

**Profile question:** **Which city are you planning?** [New York] → `/email/answer/city/{{email_token}}/nyc` · [Los Angeles] → `/email/answer/city/{{email_token}}/la` · [Orlando] → `/email/answer/city/{{email_token}}/orlando` · [Las Vegas] → `/email/answer/city/{{email_token}}/lasvegas` · [Not sure yet] → `/email/answer/city/{{email_token}}/not-sure`
*Small text:* One click, and we'll lead with your city.

---

## W4 · What sells out first (day 9, didn't click email 3)

**Subject:** What sells out first in NYC, LA, Orlando and Vegas
**Preview:** Shows, studio tours, park days and ferries: book these early.

**Body:**

Hi {{first_name}},

The things that sell out first, city by city:

- **New York**: Statue of Liberty ferries, Broadway shows and observation decks sell out on busy dates. → `/destination/nyc/tours-and-tickets`
- **Los Angeles**: Studio tours fill up on weekends and in summer. → `/destination/la/tours-and-tickets`
- **Orlando**: Park tickets cost more on busy dates; character dining fills up early. → `/destination/orlando/tours-and-tickets`
- **Las Vegas**: Popular shows sell out on Friday and Saturday nights. → `/destination/lasvegas/tours-and-tickets`

Tell us your dates and we'll remind you when it's time to book.

Questions about your trip? Just reply.

**Profile question:** **When's your trip?** [Pick my dates] → `/email/answer/dates/{{email_token}}` · [Not decided yet] → `/email/answer/dates/{{email_token}}/not-decided`
*Small text:* We'll time hotel prices and pre-trip tips to your dates.

---

## W4a · Your book-ahead list (day 9, clicked email 3)

### New York

**Subject:** Your NYC book-ahead list
**Preview:** What to book before you go, and how to get around once you're there.

**Body:**

Hi {{first_name}},

Two things to sort before your New York trip:

- **Book ahead:** Statue of Liberty ferries, Broadway shows and timed-entry observation decks sell out on busy dates. → `/destination/nyc/tours-and-tickets`
- **Getting around:** The subway runs around the clock. Tap the same contactless card or phone every ride, and you'll never pay more than $35 in a week. → `/destination/nyc/subway-safety-guide`

**Also planning another city?**

- **Los Angeles**: Studio tours fill up on weekends and in summer. → `/destination/la/tours-and-tickets`
- **Orlando**: Park tickets cost more on busy dates; character dining fills up early. → `/destination/orlando/tours-and-tickets`
- **Las Vegas**: Popular shows sell out on Friday and Saturday nights. → `/destination/lasvegas/tours-and-tickets`

Questions about your trip? Just reply.

**Profile question:** **Who's going?** [Just me] → `/email/answer/party/{{email_token}}/solo` · [Couple] → `/email/answer/party/{{email_token}}/couple` · [Family with kids] → `/email/answer/party/{{email_token}}/family` · [Group of friends] → `/email/answer/party/{{email_token}}/friends`
*Small text:* We'll suggest hotels and guides that suit how you travel.

### Los Angeles

**Subject:** Your LA book-ahead list
**Preview:** What to book before you go, and how to get around once you're there.

**Body:**

Hi {{first_name}},

Two things to sort before your Los Angeles trip:

- **Book ahead:** Studio tours run at set times, and popular dates fill up, especially on weekends and in summer. → `/destination/la/tours-and-tickets`
- **Getting around:** Metro rail is quick between Downtown, Hollywood, Universal and Santa Monica, and a tap caps at $5 a day. For beaches and day trips, a car is easier. → `/destination/la/la-metro-map`

**Also planning another city?**

- **New York**: Statue of Liberty ferries, Broadway shows and observation decks sell out on busy dates. → `/destination/nyc/tours-and-tickets`
- **Orlando**: Park tickets cost more on busy dates; character dining fills up early. → `/destination/orlando/tours-and-tickets`
- **Las Vegas**: Popular shows sell out on Friday and Saturday nights. → `/destination/lasvegas/tours-and-tickets`

Questions about your trip? Just reply.

**Profile question:** **Who's going?** [Just me] → `/email/answer/party/{{email_token}}/solo` · [Couple] → `/email/answer/party/{{email_token}}/couple` · [Family with kids] → `/email/answer/party/{{email_token}}/family` · [Group of friends] → `/email/answer/party/{{email_token}}/friends`
*Small text:* We'll suggest hotels and guides that suit how you travel.

### Orlando

**Subject:** Your Orlando book-ahead list
**Preview:** What to book before you go, and how to get around once you're there.

**Body:**

Hi {{first_name}},

Two things to sort before your Orlando trip:

- **Book ahead:** Park tickets cost more on busy dates, and character dining and popular restaurants fill up early in school holidays. → `/destination/orlando/tours-and-tickets`
- **Getting around:** If you rent a car, ask how tolls are billed before you drive off. The main roads from the airport are toll roads, and billing by plate costs more. → `/destination/orlando/getting-to-orlando`

**Also planning another city?**

- **New York**: Statue of Liberty ferries, Broadway shows and observation decks sell out on busy dates. → `/destination/nyc/tours-and-tickets`
- **Los Angeles**: Studio tours fill up on weekends and in summer. → `/destination/la/tours-and-tickets`
- **Las Vegas**: Popular shows sell out on Friday and Saturday nights. → `/destination/lasvegas/tours-and-tickets`

Questions about your trip? Just reply.

**Profile question:** **Who's going?** [Just me] → `/email/answer/party/{{email_token}}/solo` · [Couple] → `/email/answer/party/{{email_token}}/couple` · [Family with kids] → `/email/answer/party/{{email_token}}/family` · [Group of friends] → `/email/answer/party/{{email_token}}/friends`
*Small text:* We'll suggest hotels and guides that suit how you travel.

### Las Vegas

**Subject:** Your Vegas book-ahead list
**Preview:** What to book before you go, and how to get around once you're there.

**Body:**

Hi {{first_name}},

Two things to sort before your Las Vegas trip:

- **Book ahead:** Popular shows sell out, especially on Friday and Saturday nights. → `/destination/lasvegas/tours-and-tickets`
- **Getting around:** The Strip is longer than it looks. The Deuce bus runs 24 hours and the Monorail runs along the east side, so plan rides, not long walks. → `/destination/lasvegas/strip-transportation-map`

**Also planning another city?**

- **New York**: Statue of Liberty ferries, Broadway shows and observation decks sell out on busy dates. → `/destination/nyc/tours-and-tickets`
- **Los Angeles**: Studio tours fill up on weekends and in summer. → `/destination/la/tours-and-tickets`
- **Orlando**: Park tickets cost more on busy dates; character dining fills up early. → `/destination/orlando/tours-and-tickets`

Questions about your trip? Just reply.

**Profile question:** **Who's going?** [Just me] → `/email/answer/party/{{email_token}}/solo` · [Couple] → `/email/answer/party/{{email_token}}/couple` · [Family with kids] → `/email/answer/party/{{email_token}}/family` · [Group of friends] → `/email/answer/party/{{email_token}}/friends`
*Small text:* We'll suggest hotels and guides that suit how you travel.

### City not known

**Subject:** What sells out first in NYC, LA, Orlando and Vegas
**Preview:** Shows, studio tours, park days and ferries: book these early.

**Body:**

Hi {{first_name}},

The things that sell out first, city by city:

- **New York**: Statue of Liberty ferries, Broadway shows and observation decks sell out on busy dates. → `/destination/nyc/tours-and-tickets`
- **Los Angeles**: Studio tours fill up on weekends and in summer. → `/destination/la/tours-and-tickets`
- **Orlando**: Park tickets cost more on busy dates; character dining fills up early. → `/destination/orlando/tours-and-tickets`
- **Las Vegas**: Popular shows sell out on Friday and Saturday nights. → `/destination/lasvegas/tours-and-tickets`

Questions about your trip? Just reply.

**Profile question:** **Which city are you planning?** [New York] → `/email/answer/city/{{email_token}}/nyc` · [Los Angeles] → `/email/answer/city/{{email_token}}/la` · [Orlando] → `/email/answer/city/{{email_token}}/orlando` · [Las Vegas] → `/email/answer/city/{{email_token}}/lasvegas` · [Not sure yet] → `/email/answer/city/{{email_token}}/not-sure`
*Small text:* One click, and we'll lead with your city.
