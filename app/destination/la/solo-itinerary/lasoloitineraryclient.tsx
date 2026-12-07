"use client";
import HeroBanner from "../../../components/Header/HeroBanner";
import NavigationHeader from "../../../components/Header/NavigationHeader";
import Footer from "@/app/components/Header/Footer/footer";
import BookingCTA from './components/BookingCTA/BookingCTA';
import FAQ from "./components/FAQ/FAQ";
import SoloItineraryHero from './components/SoloItineraryHero/SoloItineraryHero';
import SoloDay1 from './components/SoloDay1/SoloDay1';
import SoloDay2 from './components/SoloDay2/SoloDay2';
import SoloDay3 from './components/SoloDay3/SoloDay3';
import EmailSignup from '@/app/components/destination/EmailSignup/EmailSignup';

interface FaqItem {
  id?: string;
  question: string;
  answer: string;
}

// Define props for the component
interface SoloItineraryClientProps {
  grouped: Record<string, FaqItem[]>;
}

export default function LASoloItineraryClient({ grouped }: SoloItineraryClientProps) {

    return(
      <>
    <div className="App">
      <NavigationHeader />
      <HeroBanner image={`/data/majorcities/losangeles/assets/solo-travel-itinerary.png`} bannerText="" variant="wide" />
      <BookingCTA variant="slim" text="Book hotels for your Los Angeles trip →" href="/destination/la/hotel?from=solo-itinerary" label="Book this trip" />
      <SoloItineraryHero />
      <EmailSignup
        source="la-solo-itinerary"
        city="LA"
        headline="Get the free 3-day LA itinerary"
        subheadline="A printable day-by-day plan: Hollywood and Griffith, Santa Monica and Venice, then Downtown, with Metro and car options, costs and a budget."
        buttonLabel="Send me the itinerary"
        offerName="3-day LA itinerary"
        successMessage="Your 3-day LA itinerary is on its way."
      />
      <SoloDay1 />
      <SoloDay2 />
      <SoloDay3 />
      <FAQ groupedFaqs={grouped}/>
      <BookingCTA variant="full" text="Find the right hotel for your LA stay" href="/destination/la/hotel?from=solo-itinerary" label="Book your trip" />
      <Footer />
    </div>
    </>
);
}
