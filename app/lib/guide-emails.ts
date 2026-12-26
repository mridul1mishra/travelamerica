// Guide emails: the travel guide sent once a new member verifies their email (registration on
// /register is the only signup), followed by the drip series in app/api/drip. Everyone who gets
// them is a verified row in member_user with guide_emails_consent_at set; unsubscribing sets
// unsubscribed_at.
import { unsubscribeHeaders, unsubscribeUrl } from "./unsubscribeToken";
import { checklistForSource, cityForSource, getsFollowUpEmails, type ChecklistCity, type ItineraryCity } from "./guide-source";
import type { PromisedPack } from "./nurture/send";
import { itineraryLinkPath, itineraryPagePath } from "./itineraries";
import { checklistLinkPath, checklistPath } from "./checklists";
import { tagEmailLinks } from "./email-click";
import { emailHeader } from "./email-brand";

const siteUrl = 'https://www.travelsamericas.com';

type EmailLink = {
  label: string;
  url: string;
};

type SignupOffer = {
  subject: string;
  preheader: string;
  heading: string;
  intro: string;
  bullets: string[];
  primaryLabel: string;
  secondaryHeading: string;
  secondaryText: string;
  secondaryLinks: EmailLink[];
  /** Header image; leave out for no image. */
  image?: { url: string; alt: string };
  /** What the button downloads, for the "works for 30 days" note. Default: "itinerary". */
  pdfName?: string;
};

// CAN-SPAM: commercial email must show a valid postal address (street, USPS PO box or registered private
// mailbox). Set POSTAL_ADDRESS in .env.local and in Vercel; the line is left out while it isn't set.
function postalLine(): string {
  const address = (process.env.POSTAL_ADDRESS ?? '').trim().slice(0, 200)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return address ? `Travels Americas · ${address}<br/>` : '';
}


function guideLink(label: string, path: string): EmailLink {
  return { label, url: `${siteUrl}${path}` };
}

// Orlando signups (sources start with "orlando-", see app/lib/guide-source.ts) get the Orlando pack.
function orlandoOffer(source: string): SignupOffer {
  const offer: SignupOffer = {
    subject: 'Your Orlando planning pack is ready',
    preheader: 'Your 3-day Orlando itinerary PDF is inside, plus the guide links that match what you requested.',
    heading: 'Your Orlando planning pack is ready',
    intro:
      'Thanks for signing up. Start with the printable 3-day Orlando itinerary PDF: a Universal day with single-rider tips, a Kennedy Space Center day trip and a slower local day. Then use the guide links below to plan the part of your trip you were researching.',
    bullets: [
      'A printable 3-day Orlando itinerary PDF',
      'Times, costs and directions for every stop',
      'A packing list and a budget breakdown',
      'Solo safety notes for this route',
    ],
    primaryLabel: 'Download the 3-day Orlando itinerary PDF',
    secondaryHeading: 'Useful next reads',
    secondaryText: 'These are the most relevant Orlando planning guides based on where you signed up.',
    secondaryLinks: [
      guideLink('Open the Orlando solo itinerary', '/destination/orlando/solo-itinerary'),
      guideLink('Compare the best areas to stay', '/destination/orlando/best-areas-to-stay'),
      guideLink('Check the Orlando safety guide', '/destination/orlando/safety-guide'),
    ],
  };
  if (source.includes('female-solo')) {
    offer.secondaryLinks = [
      guideLink('Read the Orlando female solo travel guide', '/destination/orlando/orlando-female-solo-travel-guide'),
      guideLink('Check the Orlando safety guide', '/destination/orlando/safety-guide'),
      guideLink('Compare the best areas to stay', '/destination/orlando/best-areas-to-stay'),
    ];
  } else if (source.includes('getting-to')) {
    offer.secondaryLinks = [
      guideLink('Plan getting to Orlando', '/destination/orlando/getting-to-orlando'),
      guideLink('Compare the best areas to stay', '/destination/orlando/best-areas-to-stay'),
      guideLink('Open the Orlando solo itinerary', '/destination/orlando/solo-itinerary'),
    ];
  } else if (source.includes('best-time')) {
    offer.secondaryLinks = [
      guideLink('Compare the best time to visit Orlando', '/destination/orlando/best-time-to-visit'),
      guideLink('Open the Orlando solo itinerary', '/destination/orlando/solo-itinerary'),
      guideLink('Compare the best areas to stay', '/destination/orlando/best-areas-to-stay'),
    ];
  } else if (source.includes('free-things')) {
    offer.secondaryLinks = [
      guideLink('Browse free things to do in Orlando', '/destination/orlando/free-things-to-do'),
      guideLink('Open the Orlando solo itinerary', '/destination/orlando/solo-itinerary'),
      guideLink('Compare the best areas to stay', '/destination/orlando/best-areas-to-stay'),
    ];
  }
  return offer;
}

// Checklist boxes (source contains "checklist", see checklistForSource) get the safety checklist only.
function checklistOffer(city: ChecklistCity, source: string): SignupOffer {
  if (city === 'la') {
    const female = source.includes('female');
    return {
      subject: 'Your LA safety checklist is ready',
      preheader: 'Your printable 2-page LA safety checklist is inside: LAX, driving, Metro, nights out and earthquakes.',
      heading: 'Your LA safety checklist is ready',
      intro:
        'Thanks for signing up. Here is the printable 2-page Los Angeles safety checklist you asked for. Tick it off before you go and keep it on your phone while you are there.',
      bullets: [
        'Arriving at LAX: LAX-it pickups and getting to Metro',
        'Driving and parking: how to avoid car break-ins',
        'LA Metro: where to ride at night and how to report a problem',
        'Heat, wildfire smoke and earthquake basics, plus who to call',
      ],
      primaryLabel: 'Download the LA safety checklist',
      secondaryHeading: 'Useful next reads',
      secondaryText: 'The full guides behind the checklist.',
      secondaryLinks: female ? [
        guideLink('Read the LA solo female travel guide', '/destination/la/la-female-solo-travel-guide'),
        guideLink('Check the LA safety guide', '/destination/la/safety-guide'),
        guideLink('Is LA safe at night?', '/destination/la/is-la-safe-at-night'),
      ] : [
        guideLink('Check the LA safety guide', '/destination/la/safety-guide'),
        guideLink('Is the LA Metro safe?', '/destination/la/metro-safety-guide'),
        guideLink('Is LA safe at night?', '/destination/la/is-la-safe-at-night'),
      ],
      pdfName: 'checklist',
    };
  }
  const first = source.includes('subway')
    ? guideLink('Read the NYC subway safety guide', '/destination/nyc/subway-safety-guide')
    : source.includes('female')
      ? guideLink('Read the solo female NYC guide', '/destination/nyc/nyc-female-solo-travel-guide')
      : guideLink('Read the NYC safety guide', '/destination/nyc/nyc-safety-guide');
  const rest = [
    guideLink('Read the NYC safety guide', '/destination/nyc/nyc-safety-guide'),
    guideLink('Read the NYC subway safety guide', '/destination/nyc/subway-safety-guide'),
    guideLink('Is NYC safe at night?', '/destination/nyc/is-nyc-safe-at-night'),
  ].filter((l) => l.url !== first.url);
  return {
    subject: 'Your NYC safety checklist is ready',
    preheader: 'Your printable 2-page NYC safety checklist is inside: airports, the subway, nights out and who to call.',
    heading: 'Your NYC safety checklist is ready',
    intro:
      'Thanks for signing up. Here is the printable 2-page New York City safety checklist you asked for. Tick it off before you go and keep it on your phone while you are there.',
    bullets: [
      'Arriving at JFK, LaGuardia or Newark without the ride scams',
      'The subway: where to ride late, paying with OMNY, getting help',
      'Nights out, common scams, and a section for solo and solo female travelers',
      'Who to call if something goes wrong: 911, 311, 988 and more',
    ],
    primaryLabel: 'Download the NYC safety checklist',
    secondaryHeading: 'Useful next reads',
    secondaryText: 'The full guides behind the checklist.',
    secondaryLinks: [first, ...rest.slice(0, 2)],
    pdfName: 'checklist',
  };
}

/** The checklist button: the member's personal link (30 days, no sign-in), or the members-only checklist link. */
export function checklistButtonUrl(city: ChecklistCity, memberId?: string): string {
  try {
    if (memberId) return `${siteUrl}${checklistLinkPath(memberId, city)}`;
  } catch (error) {
    console.error('Checklist link failed', error instanceof Error ? error.message : error);
  }
  return `${siteUrl}${checklistPath(city)}`;
}

// LA signups (sources start with "la-", see app/lib/guide-source.ts) get the LA pack: LA links only.
function laOffer(source: string): SignupOffer {
  const offer: SignupOffer = {
    subject: 'Your Los Angeles planning pack is ready',
    preheader: 'Your 3-day LA itinerary PDF is inside, plus the LA guide links that match what you requested.',
    heading: 'Your Los Angeles planning pack is ready',
    intro:
      'Thanks for signing up. Start with the printable 3-day Los Angeles itinerary PDF: Hollywood and Griffith Observatory, Santa Monica and Venice, then Downtown, with Metro and car options for every day. Then use the guide links below to plan the part of your trip you were researching.',
    bullets: [
      'A printable 3-day Los Angeles itinerary PDF',
      'Getting there by car or by Metro, for every stop',
      'A packing list and a budget breakdown',
      'Solo safety notes for this route',
    ],
    primaryLabel: 'Download the 3-day LA itinerary PDF',
    secondaryHeading: 'Useful next reads',
    secondaryText: 'These are the most relevant Los Angeles planning guides based on where you signed up.',
    secondaryLinks: [
      guideLink('Open the LA solo itinerary', '/destination/la/solo-itinerary'),
      guideLink('Compare the best areas to stay in LA', '/destination/la/best-areas-to-stay'),
      guideLink('Check the LA safety guide', '/destination/la/safety-guide'),
    ],
  };
  if (source.includes('best-areas')) {
    offer.secondaryLinks = [
      guideLink('Compare the best areas to stay in LA', '/destination/la/best-areas-to-stay'),
      guideLink('Check the LA safety guide', '/destination/la/safety-guide'),
      guideLink('Is the LA Metro safe?', '/destination/la/metro-safety-guide'),
    ];
  } else if (source.includes('things-to-do')) {
    offer.secondaryLinks = [
      guideLink('Browse things to do in LA', '/destination/la/things-to-do'),
      guideLink('Open the LA solo itinerary', '/destination/la/solo-itinerary'),
      guideLink('Compare the best areas to stay in LA', '/destination/la/best-areas-to-stay'),
    ];
  } else if (source.includes('solo-trip')) {
    offer.secondaryLinks = [
      guideLink('Read the solo trip to LA guide', '/destination/la/solo-trip-to-la'),
      guideLink('Read the LA solo female travel guide', '/destination/la/la-female-solo-travel-guide'),
      guideLink('Compare the best areas to stay in LA', '/destination/la/best-areas-to-stay'),
    ];
  }
  return offer;
}

// Las Vegas signups (sources start with "lasvegas-", see app/lib/guide-source.ts) get the Las Vegas pack:
// Las Vegas links only. No safety-guide link: that page still lists "areas to avoid" (docs/Pending/pending-guides.md).
function lasVegasOffer(source: string): SignupOffer {
  const offer: SignupOffer = {
    subject: 'Your Las Vegas planning pack is ready',
    preheader: 'Your 3-day Las Vegas itinerary PDF is inside, plus the Las Vegas guide links that match what you requested.',
    heading: 'Your Las Vegas planning pack is ready',
    intro:
      'Thanks for signing up. Start with the printable 3-day Las Vegas itinerary PDF: the Center Strip on foot, Downtown and Fremont Street, then Red Rock Canyon, with Monorail, rideshare and car options. Then use the guide links below to plan the part of your trip you were researching.',
    bullets: [
      'A printable 3-day Las Vegas itinerary PDF',
      'What to book ahead, and how to get around each day',
      'A packing list and a budget breakdown',
      'Solo safety notes for this route',
    ],
    primaryLabel: 'Download the 3-day Las Vegas itinerary PDF',
    secondaryHeading: 'Useful next reads',
    secondaryText: 'These are the most relevant Las Vegas planning guides based on where you signed up.',
    secondaryLinks: [
      guideLink('Open the Las Vegas solo itinerary', '/destination/lasvegas/solo-itinerary'),
      guideLink('Compare the best areas to stay in Las Vegas', '/destination/lasvegas/best-areas-to-stay'),
      guideLink('Browse things to do in Las Vegas', '/destination/lasvegas/things-to-do'),
    ],
  };
  if (source.includes('best-areas')) {
    offer.secondaryLinks = [
      guideLink('Compare the best areas to stay in Las Vegas', '/destination/lasvegas/best-areas-to-stay'),
      guideLink('Getting around the Strip', '/destination/lasvegas/strip-transportation-map'),
      guideLink('Browse things to do in Las Vegas', '/destination/lasvegas/things-to-do'),
    ];
  } else if (source.includes('things-to-do')) {
    offer.secondaryLinks = [
      guideLink('Browse things to do in Las Vegas', '/destination/lasvegas/things-to-do'),
      guideLink('Open the Las Vegas solo itinerary', '/destination/lasvegas/solo-itinerary'),
      guideLink('Compare the best areas to stay in Las Vegas', '/destination/lasvegas/best-areas-to-stay'),
    ];
  } else if (source.includes('solo-trip')) {
    offer.secondaryLinks = [
      guideLink('Read the solo trip to Las Vegas guide', '/destination/lasvegas/solo-trip-to-lasvegas'),
      guideLink('Open the Las Vegas solo itinerary', '/destination/lasvegas/solo-itinerary'),
      guideLink('Compare the best areas to stay in Las Vegas', '/destination/lasvegas/best-areas-to-stay'),
    ];
  }
  return offer;
}

function offerForSource(source?: string): SignupOffer {
  const normalizedSource = (source ?? '').toLowerCase();
  if (cityForSource(normalizedSource) === 'orlando') return orlandoOffer(normalizedSource);
  if (cityForSource(normalizedSource) === 'la') return laOffer(normalizedSource);
  if (cityForSource(normalizedSource) === 'lasvegas') return lasVegasOffer(normalizedSource);

  const defaultLinks = [
    guideLink('Open the 3-day NYC solo itinerary', '/destination/nyc/solo-itinerary'),
    guideLink('Compare the best areas to stay', '/destination/nyc/best-areas-to-stay'),
    guideLink('Check the NYC safety guide', '/destination/nyc/nyc-safety-guide'),
  ];

  const baseOffer: SignupOffer = {
    subject: 'Your NYC planning pack is ready',
    preheader:
      'Your 3-day NYC itinerary PDF is inside, plus the guide links that match what you requested.',
    heading: 'Your NYC planning pack is ready',
    intro:
      'Thanks for signing up. Start with the printable 3-day NYC itinerary PDF, then use the guide links below to plan the exact part of your trip you were researching.',
    bullets: [
      'A printable 3-day NYC itinerary PDF',
      'Route ideas you can adapt for your trip length',
      'Practical links for hotels, safety, transport, and timing',
      'A cleaner way to keep the main planning pieces in one place',
    ],
    primaryLabel: 'Download the 3-day NYC itinerary PDF',
    secondaryHeading: 'Useful next reads',
    secondaryText: 'These are the most relevant NYC planning guides based on where you signed up.',
    secondaryLinks: defaultLinks,
    image: { url: `${siteUrl}/email/NYC-Itinerary.jpg`, alt: 'NYC itinerary - Empire State Building at golden hour' },
  };

  if (normalizedSource.includes('female-solo')) {
    return {
      ...baseOffer,
      subject: 'Your solo female NYC planning pack is ready',
      heading: 'Your solo female NYC planning pack is ready',
      intro:
        'Thanks for signing up. The PDF gives you a usable 3-day route, and the links below help with the solo-female-specific decisions: where to stay, subway comfort, and late-night judgment calls.',
      bullets: [
        'A printable 3-day NYC itinerary PDF',
        'Solo-friendly route structure you can adapt',
        'Safety and subway guides for decision points, not fear',
        'Neighborhood and hotel-area checks before you book',
      ],
      secondaryLinks: [
        guideLink('Read the solo female NYC guide', '/destination/nyc/nyc-female-solo-travel-guide'),
        guideLink('Check the NYC safety guide', '/destination/nyc/nyc-safety-guide'),
        guideLink('Use the NYC subway safety guide', '/destination/nyc/subway-safety-guide'),
      ],
    };
  }

  if (normalizedSource.includes('subway')) {
    return {
      ...baseOffer,
      subject: 'Your NYC subway safety planning pack is ready',
      heading: 'Your NYC subway safety planning pack is ready',
      intro:
        'Thanks for signing up. The PDF gives you the trip route, and the links below help you make calmer subway decisions by time of day, station, and route.',
      bullets: [
        'A printable 3-day NYC itinerary PDF',
        'Subway safety guidance for first-time visitors',
        'A quick official subway map link',
        'Late-night and airport-transfer planning links',
      ],
      secondaryLinks: [
        guideLink('Read the NYC subway safety guide', '/destination/nyc/subway-safety-guide'),
        guideLink(
          'Open the official NYC subway map PDF',
          '/data/majorcities/newyork/assets/map/nyc-subway-map.pdf'
        ),
        guideLink('Plan getting to NYC from the airport', '/destination/nyc/getting-to-nyc'),
      ],
    };
  }

  if (normalizedSource.includes('safety')) {
    return {
      ...baseOffer,
      subject: 'Your NYC safety planning pack is ready',
      heading: 'Your NYC safety planning pack is ready',
      intro:
        'Thanks for signing up. The PDF gives you a practical 3-day route, and the links below help you sense-check where to stay, how to move around, and what to avoid over-optimizing.',
      bullets: [
        'A printable 3-day NYC itinerary PDF',
        'Safety guidance based on practical traveler decisions',
        'Subway and late-night route checks',
        'Stay-area notes before you compare hotels',
      ],
      secondaryLinks: [
        guideLink('Read the NYC safety guide', '/destination/nyc/nyc-safety-guide'),
        guideLink('Use the NYC subway safety guide', '/destination/nyc/subway-safety-guide'),
        guideLink('Compare the best areas to stay', '/destination/nyc/best-areas-to-stay'),
      ],
    };
  }

  if (normalizedSource.includes('best-time')) {
    return {
      ...baseOffer,
      subject: 'Your NYC trip timing pack is ready',
      heading: 'Your NYC trip timing pack is ready',
      intro:
        'Thanks for signing up. The PDF gives you the 3-day route, and the links below help you decide when to go based on weather, crowds, prices, and booking windows.',
      bullets: [
        'A printable 3-day NYC itinerary PDF',
        'Timing notes for weather and crowds',
        'Booking-window checks before you lock flights or hotels',
        'A route you can adapt by season',
      ],
      secondaryLinks: [
        guideLink('Compare the best time to visit NYC', '/destination/nyc/best-time-to-visit'),
        guideLink('Open the 3-day NYC itinerary', '/destination/nyc/solo-itinerary'),
        guideLink('Compare NYC stay areas', '/destination/nyc/best-areas-to-stay'),
      ],
    };
  }

  if (normalizedSource.includes('getting-to-nyc')) {
    return {
      ...baseOffer,
      subject: 'Your NYC arrival planning pack is ready',
      heading: 'Your NYC arrival planning pack is ready',
      intro:
        'Thanks for signing up. The PDF gives you the 3-day route, and the links below help you handle the arrival pieces: airport transfers, first-day routing, and where to stay.',
      bullets: [
        'A printable 3-day NYC itinerary PDF',
        'Airport and arrival planning links',
        'First-day route checks',
        'Hotel-area guidance before you book',
      ],
      secondaryLinks: [
        guideLink('Plan getting to NYC', '/destination/nyc/getting-to-nyc'),
        guideLink('Compare the best areas to stay', '/destination/nyc/best-areas-to-stay'),
        guideLink('Open the 3-day NYC itinerary', '/destination/nyc/solo-itinerary'),
      ],
    };
  }

  if (normalizedSource.includes('free-things')) {
    return {
      ...baseOffer,
      subject: 'Your NYC free-things planning pack is ready',
      heading: 'Your NYC free-things planning pack is ready',
      intro:
        'Thanks for signing up. The PDF gives you the 3-day route, and the links below help you add free sights, low-cost breaks, and flexible backups.',
      bullets: [
        'A printable 3-day NYC itinerary PDF',
        'Free and low-cost planning links',
        'Rainy-day and flexible filler ideas',
        'A route you can adjust without blowing the budget',
      ],
      secondaryLinks: [
        guideLink('Browse free things to do in NYC', '/destination/nyc/free-things-to-do'),
        guideLink('Open the NYC things-to-do guide', '/destination/nyc/things-to-do'),
        guideLink('Open the 3-day NYC itinerary', '/destination/nyc/solo-itinerary'),
      ],
    };
  }

  if (normalizedSource.includes('best-areas')) {
    return {
      ...baseOffer,
      subject: 'Your NYC stay-area planning pack is ready',
      heading: 'Your NYC stay-area planning pack is ready',
      intro:
        'Thanks for signing up. The PDF gives you the route, and the links below help you choose a base that makes the trip easier instead of just chasing the cheapest hotel.',
      bullets: [
        'A printable 3-day NYC itinerary PDF',
        'Neighborhood and stay-area planning links',
        'Safety and subway checks before booking',
        'A route you can use to test hotel location fit',
      ],
      secondaryLinks: [
        guideLink('Compare the best areas to stay', '/destination/nyc/best-areas-to-stay'),
        guideLink('Check the NYC safety guide', '/destination/nyc/nyc-safety-guide'),
        guideLink('Use the NYC subway safety guide', '/destination/nyc/subway-safety-guide'),
      ],
    };
  }

  if (normalizedSource.includes('solo-trip')) {
    return {
      ...baseOffer,
      subject: 'Your NYC solo trip planning pack is ready',
      heading: 'Your NYC solo trip planning pack is ready',
      intro:
        'Thanks for signing up. The PDF gives you a concrete 3-day route, and the links below help with solo-specific choices: where to stay, how to move around, and how to keep the trip simple.',
      bullets: [
        'A printable 3-day NYC itinerary PDF',
        'Solo-friendly route structure',
        'Neighborhood and safety planning links',
        'Useful next reads for confidence and logistics',
      ],
      secondaryLinks: [
        guideLink('Read the NYC solo trip guide', '/destination/nyc/solo-trip-to-nyc'),
        guideLink('Open the 3-day NYC itinerary', '/destination/nyc/solo-itinerary'),
        guideLink('Compare the best areas to stay', '/destination/nyc/best-areas-to-stay'),
      ],
    };
  }

  if (normalizedSource.includes('solo-itinerary')) {
    return {
      ...baseOffer,
      subject: 'Your printable NYC itinerary is ready',
      heading: 'Your printable NYC itinerary is ready',
      intro:
        'Thanks for signing up. Your printable 3-day NYC itinerary PDF is below, with a few practical guide links to help you sense-check hotels, safety, and timing.',
      bullets: [
        'A printable 3-day NYC itinerary PDF',
        'Morning-to-night route structure',
        'Planning links for stay areas and safety',
        'A simple base you can customize for your exact dates',
      ],
    };
  }

  return baseOffer;
}

/**
 * The itinerary button: the member's personal link (opens the PDF for 30 days without signing in),
 * or, without a member ID, the itinerary page where members sign in to download it.
 */
/** What a signup from this source is promised (the welcome email's heading and list), for /register to show. */
export function signupOfferSummary(source?: string): { heading: string; bullets: string[] } {
  const checklist = checklistForSource(source);
  const offer = checklist ? checklistOffer(checklist, (source ?? '').toLowerCase()) : offerForSource(source);
  return { heading: offer.heading, bullets: offer.bullets };
}

export function itineraryButtonUrl(city: ItineraryCity, memberId?: string): string {
  try {
    if (memberId) return `${siteUrl}${itineraryLinkPath(memberId, city)}`;
  } catch (error) {
    console.error('Itinerary link failed', error instanceof Error ? error.message : error);
  }
  return `${siteUrl}${itineraryPagePath(city)}`;
}

export async function sendWelcomeEmail(email: string, source?: string, memberId?: string): Promise<boolean> {
  const apiKey = process.env.SMTP2GO_API_KEY;
  const fromEmail = process.env.SMTP2GO_FROM_EMAIL;
  const fromName = process.env.SMTP2GO_FROM_NAME ?? 'Travels Americas';

  if (!apiKey || !fromEmail) {
    console.error('SMTP2GO env vars not set - skipping welcome email');
    return false;
  }

  const checklist = checklistForSource(source);
  const offer = checklist ? checklistOffer(checklist, (source ?? '').toLowerCase()) : offerForSource(source);
  const pdfUrl = checklist ? checklistButtonUrl(checklist, memberId) : itineraryButtonUrl(cityForSource(source), memberId);
  const unsub = unsubscribeUrl(email);
  const bulletItems = offer.bullets.map((bullet) => `<li>${bullet}</li>`).join('');
  const secondaryLinks = offer.secondaryLinks
    .map(
      (link) =>
        `<li style="margin:0 0 10px"><a href="${link.url}" style="color:#2563eb;text-decoration:none;font-weight:700">${link.label}</a></li>`
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
    <body style="margin:0;padding:0;background:#f9fafb">

    <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;color:#f9fafb">
      ${offer.preheader}
    </div>

    <div style="font-family:sans-serif;max-width:560px;margin:0 auto;background:#fff;padding:32px 24px;color:#111827">
      ${emailHeader()}
      ${offer.image ? `<img src="${offer.image.url}" alt="${offer.image.alt}" width="560" style="width:100%;max-width:560px;height:auto;display:block;border-radius:8px;margin:0 0 24px"/>` : ''}

      <h2 style="color:#2563eb;margin:0 0 8px;font-size:22px">${offer.heading}</h2>
      <p style="margin:0 0 16px;line-height:1.6">${offer.intro}</p>

      <ul style="margin:0 0 20px;padding-left:20px;line-height:2;color:#374151">
        ${bulletItems}
      </ul>

      <p style="margin:0 0 24px">
        <a href="${pdfUrl}"
           style="background:#2563eb;color:#fff;padding:14px 28px;border-radius:6px;
                  text-decoration:none;font-weight:700;font-size:15px;display:inline-block">
          ${offer.primaryLabel}
        </a>
      </p>
      <p style="margin:-12px 0 24px;color:#6b7280;font-size:13px;line-height:1.5">
        This is your personal link and works for 30 days. After that, sign in at TravelsAmericas.com to download your ${offer.pdfName ?? 'itinerary'} any time.
      </p>

      <div style="background:#f9fafb;border-radius:8px;padding:16px 20px;margin:0 0 24px">
        <p style="margin:0 0 8px;font-weight:700;color:#111827">${offer.secondaryHeading}</p>
        <p style="margin:0 0 12px;color:#374151;line-height:1.8;font-size:14px">${offer.secondaryText}</p>
        <ul style="margin:0;padding-left:18px;line-height:1.6;color:#374151;font-size:14px">
          ${secondaryLinks}
        </ul>
      </div>

      <p style="margin:0 0 32px;color:#374151">Questions? Just reply to this email - we read every one.</p>

      <hr style="border:none;border-top:1px solid #e5e7eb;margin:0 0 16px"/>
      <p style="color:#9ca3af;font-size:12px;margin:0;line-height:1.6">
        You signed up at TravelsAmericas.com. We'll only ever send you useful travel content - no spam.<br/>
        ${postalLine()}<a href="${unsub}" style="color:#6b7280">Unsubscribe from these emails</a>
      </p>
    </div>
    </body>
    </html>
  `;

  const res = await fetch('https://api.smtp2go.com/v3/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: apiKey,
      to: [email],
      sender: `${fromName} <${fromEmail}>`,
      subject: offer.subject,
      // Links to site pages carry the member's click tag, so a visit from this email counts as theirs.
      html_body: memberId ? tagEmailLinks(html, memberId, 'welcome') : html,
      custom_headers: unsubscribeHeaders(email),
    }),
  });

  const data = await res.json().catch(() => null) as {
    data?: { succeeded?: number; failed?: number };
  } | null;
  if (!res.ok || data?.data?.succeeded !== 1 || data?.data?.failed !== 0) {
    console.error('SMTP2GO error:', data);
    return false;
  }
  return true;
}

type Db = { query: (sql: string, values?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>>; rowCount?: number | null }> };

/** The checklist or itinerary PDF a sign-up box promised, as a button for the welcome email (O0). */
export function promisedPack(source: string, memberId: string): PromisedPack {
  const checklist = checklistForSource(source);
  const offer = checklist ? checklistOffer(checklist, source.toLowerCase()) : offerForSource(source);
  const url = checklist ? checklistButtonUrl(checklist, memberId) : itineraryButtonUrl(cityForSource(source), memberId);
  return { label: offer.primaryLabel, url };
}

/**
 * Send the welcome email and start the follow-ups (drip_step 2 = first follow-up is next). New members get
 * O0, the one welcome email for all cities, with the PDF their sign-up box promised; the old per-city
 * planning-pack email is the fallback if O0 can't be sent, and is still what "Email it to me" sends.
 */
export async function startGuideEmails(db: Db, id: string, email: string, source: string): Promise<boolean> {
  const { rows } = await db.query(`SELECT name FROM member_user WHERE id = $1`, [id]);
  const { sendWelcomeO0 } = await import("./nurture/send"); // server-only; loaded when sending
  const accepted = await sendWelcomeO0(db, { id, email, name: (rows[0]?.name as string | null) ?? null }, promisedPack(source, id))
    || await sendWelcomeEmail(email, source, id);
  if (accepted && !getsFollowUpEmails(source)) { // every city is in FOLLOW_UP_CITIES since Dec 26, 2026
    // The drip series (app/api/drip) is about planning NYC, so Orlando, LA (checklist or itinerary) and
    // Las Vegas signups finish after the welcome email.
    await db.query(
      `UPDATE member_user SET drip_step = 6, updated_at = NOW()
       WHERE id = $1 AND drip_step <= 1 AND unsubscribed_at IS NULL`,
      [id],
    );
  } else if (accepted) {
    await db.query(
      `UPDATE member_user SET drip_step = 2, updated_at = NOW()
       WHERE id = $1 AND drip_step <= 1 AND unsubscribed_at IS NULL`,
      [id],
    );
  }
  return accepted;
}

/** After a member verifies their email: send the welcome guide if they consented and haven't had it. */
export async function sendGuideWelcomeIfDue(db: Db, userId: string): Promise<void> {
  const { rows } = await db.query(
    `SELECT id, email, guide_emails_source FROM member_user
     WHERE id = $1 AND email_verified AND guide_emails_consent_at IS NOT NULL
       AND unsubscribed_at IS NULL AND drip_step <= 1`,
    [userId],
  );
  const row = rows[0] as { id: string; email: string; guide_emails_source: string | null } | undefined;
  if (row) await startGuideEmails(db, row.id, row.email, row.guide_emails_source ?? "register");
}
