# Service emails

Emails a member asks for. They are not part of onboarding or the library,
do not change the member's email phase and do not count towards the
marketing frequency cap.

---

## G1 · The guide you asked for

**Tags:** service · sent when a signed-in member clicks "Email it to me" in a guide box · replaces today's resend of the welcome email
**Sent to:** the member who clicked, every time they click (no limit beyond the existing rate limit)

**Subject:** Your guide: {{guide_title}}
**Preview:** Here's the link you asked for, so you can read it later.

**Body:**

Hi {{first_name}},

Here's the guide you asked us to send you:

**[{{guide_title}}]** → `{{guide_path}}`

Questions about your trip? Just reply.

**Notes for the build:**
- `{{guide_title}}` and `{{guide_path}}` come from the guide box the member clicked (its source page).
- When the guide has a downloadable file (today only the NYC 3-day itinerary), add a second link under the guide link: "Download the PDF".
- No profile question and no "Planning a different city?" block: it is a reply to their request, not a marketing email. The footer keeps Manage emails and Unsubscribe.
