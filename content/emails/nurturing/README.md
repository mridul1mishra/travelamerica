# Nurturing emails: draft for approval

Nov 29, 2026 · Written for the lead nurturing plan (`C:\coding\travel-analytics\claude\lead-nurturing-plan.md`). Email content lives here, in `content/emails/nurturing`.
Test them with `node scripts/send-test-emails.mjs` (see the script's header). Previews go to one file, `content/emails/preview/preview.html`, overwritten on each run, e.g. `node scripts/send-test-emails.mjs --only O0`.
**Status: NYC flow approved Dec 25, 2026 (O1 NYC, O2 New York, NYC-1 to NYC-8); everything else is draft. Nothing is sent until the site owner approves it. Sending: `app/lib/nurture` (approved list: APPROVED_EMAILS in schedule.ts).**

## Files

| File | Emails |
| --- | --- |
| onboarding.md | O0 (one email for everyone), O1 and O2 (city versions) |
| service.md | G1: the guide a member asked for with "Email it to me" |
| library-nyc.md | NYC-1 to NYC-8 |
| library-la.md | LA-1 to LA-8 |
| library-orlando.md | ORL-1 to ORL-8 |
| library-lasvegas.md | LV-1 to LV-8 |

## How to read an email

Each email lists its **tags** (city, topic, stage, anchor), **subject**,
**preview text** (the grey line after the subject in the inbox), the
**body**, the **buttons**, the **profile question** (if any) and **facts
to recheck** before it goes live.

Links are written as site paths (`/destination/nyc/hotel`); the build adds
`https://www.travelsamericas.com` and the email tracking tags.

## Merge fields

| Field | Filled with | If unknown |
| --- | --- | --- |
| `{{first_name}}` | First word of the member's name | "there" |
| `{{city}}` | The member's main city | (email not used) |
| `{{trip_start}}` | Trip start date, e.g. "Dec 20" | (sentence removed) |
| `{{email_token}}` | The email's signed token (member ID, email ID, expiry, signature), shared by all its links | Not optional: the email is not sent without it |

## Shared blocks (added by the build to every marketing email)

**Different city** (above the footer; not in O0, which already asks which city):
> Planning a different city? [New York](#) · [Los Angeles](#) · [Orlando](#) · [Las Vegas](#)

**Trip dates** (only while dates are unknown, at most every 30 days, never in the same email as another question):
> When's your trip? [Pick my dates](/email/answer/dates/{{email_token}}) · [Not decided yet](/email/answer/dates/{{email_token}}/not-decided)
> We'll time hotel prices and pre-trip tips to your dates.

**Footer:**
> You're getting this because you created a free account at TravelsAmericas.com.
> Travels Americas · {{postal address}}
> [Manage emails](/profile/emails, sign-in required) · [Unsubscribe](/email/unsubscribe/{{email_token}}, one click)

## Approval checklist

Tick each email when approved. Edit anything directly in the files.

| Email | Approved |
| --- | --- |
| O0 Welcome | [x] Copy approved Nov 30, 2026. Goes live when the planning guide is written and the `/email/` routes are built. |
| G1 The guide you asked for | [ ] |
| O1 Top picks / which city | [x] NYC version approved Dec 25, 2026 (other cities: not yet) |
| O2 Planning for who's coming | [x] New York version approved Dec 25, 2026 (other cities: not yet) |
| NYC-1 to NYC-8 | [x] [x] [x] [x] [x] [x] [x] [x] Approved Dec 25, 2026 |
| LA-1 to LA-8 | [ ] [ ] [ ] [ ] [ ] [ ] [ ] [ ] |
| ORL-1 to ORL-8 | [ ] [ ] [ ] [ ] [ ] [ ] [ ] [ ] |
| LV-1 to LV-8 | [ ] [ ] [ ] [ ] [ ] [ ] [ ] [ ] |

## Writing rules used

- One main action per email, one profile question at most.
- Practical, calm tone, matching the site's guides: decisions, not fear.
- No prices or fares unless confirmed from an official or current source (listed under "Facts to recheck"); otherwise the email links to live prices or the guide.
- No emojis in subjects (better deliverability).
- Every email ends with "Questions about your trip? Just reply." Replies go to info@travelsamericas.com.
