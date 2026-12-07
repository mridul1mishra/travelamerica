"use client"
import Header from "@/app/components/destination/header/header";
import Hero from "./components/Hero/herobanner";
import styles from "./page.module.css";
import InfoSection from "./components/infosection/infosection";
import sectionsData from "./components/infosection/infosection.json";
import CoreSafetyPrinciplesGrid from "./components/coresafetyprinciples/CoreSafetyPrinciplesGrid";
import ScenarioSection from "./components/scenariosection/scenariosection";
import ScenarioFilter from "./components/scenariocard/ScenarioFilter";
import { safetySections } from "./components/safetysection/safetySectionsData";
import SafetySection from "./components/safetysection/SafetySection";
import MicroScenarios from "./components/microscenarios/microscenario";
import { microScenarios } from "./components/microscenarios/microScenarioData";
import { packingEssentials } from "./components/packingessential/packingEssentialData";
import PackingEssentials from "./components/packingessential/packingEssential";
import FAQAccordion from "./components/FAQAccordian/faqsection";
import faqData from "./components/FAQAccordian/FAQACcordina.json";
import Footer from "@/app/components/Header/Footer/footer";
import LinkHubGrid from "./components/linkhubgrid/LinkHubGrid";
import { WhyTrustThisGuide } from "./components/WhyTrustThisGuide/WhyTrustThisGuide";
import laWhyTrustData from "@/content/destination/la/la-female-solo-travel-guide/whyTrustItems/whyTrustItems.json";
import FemaleSafetyNarrative from "./components/safetynarrative/FemaleSafetyNarrative";
import BookingCTA from './components/BookingCTA/BookingCTA';
import EmailSignup from '@/app/components/destination/EmailSignup/EmailSignup';

const headerLinks = [
  { href: "/destination/la/best-areas-to-stay", label: "Best Areas to Stay" },
  { href: "/destination/la/solo-trip-to-la", label: "Solo Trip to LA" },
  { href: "/destination/la/safety-guide", label: "LA Safety" },
  { href: "/destination/la/la-female-solo-travel-guide", label: "Female Travel Guide" },
];

export default function FemaleSoloTravelGuide() {
  return (
      <>
      <Header links={headerLinks} />
      <BookingCTA variant="slim" text="Book your Los Angeles trip →" href="/destination/la/hotel?from=female-solo" label="See LA hotels" />
      <div className={styles.container}>
      <Hero />
      <EmailSignup
        source="la-female-solo-guide-hero-checklist"
        city="LA"
        headline="Get the LA safety checklist for solo travelers"
        subheadline="A solo and solo female section, plus rideshare, nights out, Metro and who to call, in one printable 2-page PDF."
        buttonLabel="Send me the checklist"
        offerName="LA safety checklist"
        successMessage="Your LA safety checklist is on its way."
      />
      <InfoSection sections={sectionsData.sections}/>
      <FemaleSafetyNarrative />
      <CoreSafetyPrinciplesGrid />
      <ScenarioSection />
      <ScenarioFilter />
      <SafetySection id="accommodation-safety" {...safetySections.accommodation} />
      <SafetySection id="transit-getting-around" {...safetySections.transit} />
      <SafetySection id="la-nightlife-dining" {...safetySections.night} />
      <MicroScenarios items={microScenarios} />
      <PackingEssentials items={packingEssentials} />
      <FAQAccordion faqs={faqData}/>
      <LinkHubGrid />
      <WhyTrustThisGuide data={laWhyTrustData} />
      </div>
      <BookingCTA variant="full" text="Book a safe, central hotel for solo travelers" href="/destination/la/hotel?from=female-solo" label="See LA hotels" />
      <Footer />
    </>
  );
}
