'use client';
import NycNavHeader from "./components/NycNavHeader/NycNavHeader";
import HeroSection from './components/herosection/HeroSection';
import AirportTabs from './components/airporttabs/AirportTabs';
import ScamWarning from './components/scamwarning/ScamWarning';
import ArrivalTips from './components/arrivaltips/ArrivalTips';
import BookingCTA from "./components/BookingCTA/BookingCTA";
import FAQAccordion from "./components/FAQAccordion/FAQAccordion";
import EmailSignup from "./components/EmailSignup/EmailSignup";
import Footer from "./components/Footer/Footer";

const faqData = [
  { question: 'What is the cheapest way to get from JFK to Manhattan?', answer: 'The AirTrain plus subway is the cheapest route at $11.75 per person for most riders, according to the MTA. Take the AirTrain to Jamaica or Howard Beach, then continue by subway.' },
  { question: 'Is there a subway from LaGuardia Airport?', answer: 'No direct subway line serves LaGuardia. The free Q70 LGA Link bus serves Terminals B and C and connects with the subway at Jackson Heights–Roosevelt Ave and 74 St–Broadway.' },
  { question: 'How long does it take to get from Newark Airport to Manhattan?', answer: 'Newark Airport lists the NJ Transit trip to Midtown Manhattan at about 30 minutes and $17.25. Add time for the AirTrain and for getting to your hotel. Check NJ Transit for the current fare and the Port Authority alerts for AirTrain service.' },
  { question: 'Can I take an Uber from JFK to Manhattan?', answer: 'Yes. Rideshare fares from JFK vary with traffic and demand, so check the app before you confirm. Follow airport signs to the designated rideshare pickup zones. Do not accept rides from people approaching you inside the terminal.' },
  { question: 'Which NYC airport is easiest to travel from?', answer: 'For public transit: JFK has the AirTrain with subway and LIRR connections. For rail: Newark has the NJ Transit train toward Midtown. LaGuardia has no direct rail link.' },
];

export default function GettingToNYCClient() {
  return (
    <>
      <NycNavHeader />
      <HeroSection />
      <BookingCTA
        variant="slim"
        text="Book your New York trip →"
        href="/destination/nyc/hotel?from=getting-to-nyc"
        label="Book your trip"
      />
      <EmailSignup
        source="getting-to-nyc"
        city="NYC"
        headline="Get the free 3-day NYC itinerary"
        subheadline="A printable 3-day route for after you land, plus links to our airport transfer and stay-area guides."
        buttonLabel="Send me the itinerary"
        offerName="3-day NYC itinerary"
        successMessage="Your 3-day NYC itinerary is on its way."
      />
      <AirportTabs />
      <ScamWarning />
      <ArrivalTips />
      <FAQAccordion faqs={faqData} />
      <BookingCTA
        variant="full"
        text="Book flights and hotels for your NYC trip"
        href="/destination/nyc/hotel?from=getting-to-nyc"
        label="Book your trip"
      />
      <Footer />
    </>
  );
}
