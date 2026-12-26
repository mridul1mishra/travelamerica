'use client';
import { useState } from 'react';
import styles from './AirportTabs.module.css';

const airports = [
  {
    id: 'jfk',
    code: 'JFK',
    name: 'John F. Kennedy',
    distance: 'Queens, New York',
    tagline: 'AirTrain to Jamaica and Howard Beach',
    options: [
      {
        icon: '🚇',
        name: 'AirTrain + Subway',
        cost: '$11.75 / person',
        time: 'Varies',
        bestFor: 'Solo travelers, budget trips',
        badge: 'Best Value',
        badgeColor: 'green',
        description:
          'Take the AirTrain to Jamaica or Howard Beach–JFK Airport, then continue by subway. The MTA lists $11.75 in total for most riders, which includes the $8.75 AirTrain fare and the $3 subway fare.',
      },
      {
        icon: '🚆',
        name: 'AirTrain + LIRR',
        cost: '$14–$16 / person',
        time: 'Varies',
        bestFor: 'Midtown stays',
        badge: '',
        badgeColor: '',
        description:
          'Take the AirTrain to Jamaica, then the Long Island Rail Road. The MTA lists $14 or $16 in total for most riders, depending on peak hours: $5.25 off-peak or $7.25 peak for the LIRR, plus the $8.75 AirTrain fare.',
      },
      {
        icon: '📱',
        name: 'Rideshare (Uber/Lyft)',
        cost: 'Varies',
        time: 'Varies with traffic',
        bestFor: 'Groups, heavy luggage',
        badge: '',
        badgeColor: '',
        description:
          'Follow airport signs to the designated rideshare pickup zones. Never accept rides from people approaching you in the terminal. Check the app for the price before you confirm, since it changes with demand.',
      },
      {
        icon: '🚕',
        name: 'Yellow Taxi',
        cost: '$70 flat fare + extras',
        time: 'Varies with traffic',
        bestFor: 'Simple, predictable pricing',
        badge: 'Flat Fare',
        badgeColor: 'yellow',
        description:
          'The NYC Taxi and Limousine Commission lists a $70 flat fare between JFK and Manhattan. A 50-cent MTA surcharge, a $1.00 improvement surcharge, congestion charges and a $5.00 rush-hour surcharge (weekdays 4pm to 8pm) are added, and tolls and tip are extra. The meter should show "Rate #2 - JFK Airport".',
      },
    ],
  },
  {
    id: 'lga',
    code: 'LGA',
    name: 'LaGuardia',
    distance: 'Queens, New York',
    tagline: 'No direct rail link',
    options: [
      {
        icon: '🚌',
        name: 'Q70 Bus + Subway',
        cost: '$3 / person',
        time: 'Varies',
        bestFor: 'Budget travelers',
        badge: 'Cheapest',
        badgeColor: 'green',
        description:
          'The free Q70 LGA Link Bus serves Terminals B and C and connects with the subway at Jackson Heights–Roosevelt Av and 74 St–Broadway. Only the subway fare applies after you transfer.',
      },
      {
        icon: '📱',
        name: 'Rideshare (Uber/Lyft)',
        cost: 'Varies',
        time: 'Varies with traffic',
        bestFor: 'Off-peak arrivals, luggage',
        badge: '',
        badgeColor: '',
        description:
          'Rideshare pickups are outside the terminals. Cost swings widely depending on demand, so check both apps before confirming.',
      },
      {
        icon: '🚕',
        name: 'Yellow Taxi',
        cost: 'Metered + $5 surcharge',
        time: 'Varies with traffic',
        bestFor: 'Simple, metered option',
        badge: '',
        badgeColor: '',
        description:
          'The NYC Taxi and Limousine Commission lists the standard metered fare plus a $5.00 surcharge and other applicable surcharges. It is not a flat fare like JFK. Use the official taxi line and do not take rides from anyone approaching you inside.',
      },
    ],
  },
  {
    id: 'ewr',
    code: 'EWR',
    name: 'Newark Liberty',
    distance: 'New Jersey',
    tagline: 'NJ Transit rail link toward Midtown',
    options: [
      {
        icon: '🚆',
        name: 'NJ Transit + AirTrain',
        cost: '~$17.25 / person',
        time: 'About 30 min on the train',
        bestFor: 'Most travelers',
        badge: 'Rail',
        badgeColor: 'green',
        description:
          'Take the AirTrain to Newark Airport Station, then NJ Transit toward New York. Newark Airport lists Midtown Manhattan at about 30 minutes and $17.25. Check NJ Transit for the current fare and the Port Authority alerts for AirTrain service.',
      },
      {
        icon: '🚌',
        name: 'Newark Airport Express Bus',
        cost: '$23.50 one way',
        time: 'About 50 min',
        bestFor: 'No subway, direct to Midtown',
        badge: 'No Transfer',
        badgeColor: 'blue',
        description:
          'Newark Airport lists CoachUSA service to Grand Central Terminal, Bryant Park and Port Authority Bus Terminal at about 50 minutes, $23.50 one way or $39.50 round trip. Allow more time in traffic. Schedules are on the operator’s website.',
      },
      {
        icon: '📱',
        name: 'Rideshare (Uber/Lyft)',
        cost: 'Varies',
        time: 'Varies with traffic',
        bestFor: 'Late-night, heavy luggage',
        badge: '',
        badgeColor: '',
        description:
          'Follow Ground Transportation / Ride App Pickup signs. Check the app for the price before you confirm, since it changes with demand.',
      },
      {
        icon: '🚕',
        name: 'Yellow Taxi',
        cost: '$60–$80 zone fare + extras',
        time: 'Varies with traffic',
        bestFor: 'Simple, door-to-door',
        badge: '',
        badgeColor: '',
        description:
          'Newark Airport lists zoned fares to Manhattan: $60 for Zone 1 (Battery to W 13th St), $65 for Zone 2 (W 14th to W 50th St), $70 for Zone 3 (W 51st to W 96th St), $75 for Zone 4 (W 97th to W 185th St) and $80 above W 185th St. A $2.00 airport access fee, rush-hour and bag charges, and tolls are extra. Use official taxi stands only.',
      },
    ],
  },
];

export default function AirportTabs() {
  const [activeTab, setActiveTab] = useState(0);
  const airport = airports[activeTab];

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>Choose Your Airport</h2>
        <p className={styles.sectionSubtitle}>
          Select your arrival airport to see the main transport options, with official fares checked in December 2026.
        </p>

        {/* Tab buttons */}
        <div className={styles.tabs}>
          {airports.map((ap, i) => (
            <button
              key={ap.id}
              id={ap.id}
              className={`${styles.tab} ${i === activeTab ? styles.activeTab : ''}`}
              onClick={() => setActiveTab(i)}
            >
              <span className={styles.tabCode}>{ap.code}</span>
              <span className={styles.tabName}>{ap.name}</span>
            </button>
          ))}
        </div>

        {/* Airport header */}
        <div className={styles.airportHeader}>
          <div>
            <h3 className={styles.airportName}>{airport.code} — {airport.name}</h3>
            <p className={styles.airportMeta}>📍 {airport.distance} &nbsp;·&nbsp; {airport.tagline}</p>
          </div>
        </div>

        {/* Options grid */}
        <div className={styles.optionsGrid}>
          {airport.options.map((opt) => (
            <div key={opt.name} className={styles.optionCard}>
              <div className={styles.optionHeader}>
                <span className={styles.optionIcon}>{opt.icon}</span>
                <div>
                  <div className={styles.optionName}>
                    {opt.name}
                    {opt.badge && (
                      <span className={`${styles.badge} ${styles[opt.badgeColor]}`}>
                        {opt.badge}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className={styles.optionMeta}>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Cost</span>
                  <span className={styles.metaValue}>{opt.cost}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Time</span>
                  <span className={styles.metaValue}>{opt.time}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Best for</span>
                  <span className={styles.metaValue}>{opt.bestFor}</span>
                </div>
              </div>
              <p className={styles.optionDesc}>{opt.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
