import type { Metadata } from 'next';
import GettingToNYCClient from './gettingtonyclient';
import { authorshipSchema } from '@/app/lib/authors';

export const metadata: Metadata = {
  title: 'JFK, LGA & EWR to Manhattan: Airport Transfer Guide 2026',
  description: 'JFK AirTrain plus subway is $11.75, the Q70 LaGuardia bus is free, and the NJ Transit train from Newark is about $17. NYC airport transfers compared, with official fares checked in December 2026.',
  robots: { index: true, follow: true },
  alternates: {
    canonical: 'https://www.travelsamericas.com/destination/nyc/getting-to-nyc',
  },
  openGraph: {
    title: 'JFK, LGA & EWR to Manhattan: Airport Transfer Guide 2026',
    description: 'Every option from all three NYC airports with real 2026 costs and journey times.',
    url: 'https://www.travelsamericas.com/destination/nyc/getting-to-nyc',
    siteName: 'Travels Americas',
    images: [{ url: 'https://www.travelsamericas.com/social/nyc-getting-to-nyc.png' }],
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'JFK, LGA & EWR to Manhattan: Airport Transfer Guide 2026',
    description: 'Every NYC airport transport option with real 2026 prices and scam warnings.',
    images: ['https://www.travelsamericas.com/social/nyc-getting-to-nyc.png'],
  },
};

const articleSchema = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'JFK, LGA & EWR to Manhattan: Airport Transfer Guide 2026',
  description: 'A complete guide to every transport option from JFK, LaGuardia, and Newark airports to Manhattan, with 2026 prices, journey times, and scam warnings.',
  ...authorshipSchema("mshukla", "ram"),
  publisher: { '@type': 'Organization', name: 'Travels Americas', url: 'https://www.travelsamericas.com' },
  datePublished: '2026-06-08',
  dateModified: '2026-11-21',
  mainEntityOfPage: 'https://www.travelsamericas.com/destination/nyc/getting-to-nyc',
  image: 'https://www.travelsamericas.com/social/nyc-getting-to-nyc.png',
  keywords: 'JFK to Manhattan, LaGuardia to Manhattan, Newark airport to NYC, NYC airport transfer, how to get to NYC from airport',
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What is the cheapest way to get from JFK to Manhattan?',
      acceptedAnswer: { '@type': 'Answer', text: 'The AirTrain plus subway is the cheapest route at $11.75 per person for most riders (AirTrain $8.75 plus the $3 subway fare), according to the MTA.' },
    },
    {
      '@type': 'Question',
      name: 'How do I get from LaGuardia Airport to Manhattan?',
      acceptedAnswer: { '@type': 'Answer', text: 'Take the free Q70 LGA Link bus, which serves Terminals B and C, to the Jackson Heights-Roosevelt Av subway station, then continue by subway. Only the subway fare ($3) applies.' },
    },
    {
      '@type': 'Question',
      name: 'What is the best way to get from Newark Airport to Manhattan?',
      acceptedAnswer: { '@type': 'Answer', text: 'Newark Airport lists the NJ Transit trip to Midtown Manhattan at about 30 minutes and $17.25. Check NJ Transit for the current fare.' },
    },
    {
      '@type': 'Question',
      name: 'How much does a taxi from JFK to Manhattan cost?',
      acceptedAnswer: { '@type': 'Answer', text: 'Yellow taxis between JFK and Manhattan charge a flat fare of $70, according to the NYC Taxi and Limousine Commission. Surcharges, tolls and tip are extra.' },
    },
    {
      '@type': 'Question',
      name: 'Is it safe to take an Uber or Lyft from a NYC airport?',
      acceptedAnswer: { '@type': 'Answer', text: 'Yes -- rideshares from JFK, LaGuardia, and Newark are safe. Always book via the official app and verify the license plate. Never accept rides from strangers approaching you in the terminal.' },
    },
  ],
};

const howToSchema = {
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: 'How to Get from a NYC Airport to Manhattan',
  description: 'Step-by-step guide to choosing and using the right transport option from JFK, LaGuardia, or Newark airport to Manhattan.',
  step: [
    { '@type': 'HowToStep', name: 'Identify your airport', text: 'Confirm whether you are arriving at JFK (Queens), LaGuardia (Queens), or Newark (New Jersey) -- each has different transport options and costs.' },
    { '@type': 'HowToStep', name: 'Choose your transfer method', text: 'For budget travel, take the subway (JFK AirTrain plus subway, $11.75) or the free Q70 LGA Link bus (plus the $3 subway fare). For a door-to-door ride, book a rideshare or car service in advance.' },
    { '@type': 'HowToStep', name: 'Follow signs to the correct exit or AirTrain platform', text: 'At JFK, follow AirTrain signs from baggage claim. At LaGuardia, follow LaGuardia Link Bus Q70 signs. At Newark, follow AirTrain signs to the train station.' },
    { '@type': 'HowToStep', name: 'Avoid unofficial taxis and touts', text: 'Never accept a ride from anyone approaching you in the arrivals hall. Only use licensed yellow cabs from the official taxi queue, or rideshares booked through the app.' },
    { '@type': 'HowToStep', name: 'Pay the correct fare', text: 'JFK yellow cabs charge a flat $70 fare to and from Manhattan. Newark Airport taxis use zoned fares to Manhattan, and a New York taxi heading to Newark uses the meter plus a $20 surcharge. LaGuardia taxis use the meter plus a $5 surcharge. Check the NYC TLC taxi fare page for current rates.' },
  ],
};

export default function GettingToNYCPage() {
  return (
    <>
      <script id="schema-article" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script id="schema-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script id="schema-howto" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <GettingToNYCClient />
    </>
  );
}
