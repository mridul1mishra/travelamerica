"use client"
import Header from "@/app/components/destination/header/header";
import MetroBanner from "./components/MetroBanner/MetroBanner";
import type { MetroSafetyGuide } from "./components/types-metroSafetyGuide";
const data: MetroSafetyGuide = require("./components/metro-safety-guide.json");
import styles from "./MetroSafetyGuide.module.css";
import CorePrinciples from "./components/coreprinciples/coreprinciples";
import MetroBasics from "./components/metrobasics/MetroBasics";
import PersonaBlock from "./components/PersonaBlock/PersonalBlock";
import ScenarioList from "./components/ScenarioList/ScenarioList";
import NeighborhoodNotes from "./components/neighborhood/neighborhood";
import FAQ from "./components/FAQ/FAQ";
import Checklist from "./components/checklist/checklist";
import EmergencyPlaybook from "./components/EmergencyPlaybook/EmergencyPlaybook";
import ToolsAndApps from "./components/Toolsandapps/Toolsandapps";
import Etiquette from "./components/Etiquette/Etiquette";
import InternalLinks from "./components/Interlink/Interlink";
import Footer from "../../../../app/components/Header/Footer/footer";
import WhyTrustThisGuide from "./components/whytrustthisguide/whytrustthisguide";
import BookingCTA from './components/BookingCTA/BookingCTA';
import EmailSignup from '@/app/components/destination/EmailSignup/EmailSignup';


export default function LAMetroSafetyClient(){
    const {
        hero,
        why_trust_this_guide,
        core_principles,
        metro_basics,
        personas,
        scenarios,
        neighborhood_notes,
        tools_and_apps,
        behavioral_cues,
        emergency_playbook,
        etiquette,
        checklist,
        faq,
        internal_links,
        footer_cta
    } = data;
    return(
        <>

        <Header />
        <BookingCTA variant="slim" text="Browse Los Angeles hotels →" href="/destination/la/hotel?from=metro-safety-guide" label="See LA hotels" />
        <div className={styles.pageWrapper}>
      <MetroBanner hero={hero} />
      <EmailSignup
        source="la-metro-safety-hero-checklist"
        city="LA"
        headline="Get the LA safety checklist"
        subheadline="Paying with TAP, where to ride at night, how to report a problem on Metro, plus LAX and driving tips in one printable 2-page PDF."
        buttonLabel="Send me the checklist"
        offerName="LA safety checklist"
        successMessage="Your LA safety checklist is on its way."
      />

      <WhyTrustThisGuide data={data.why_trust_this_guide} />

      <CorePrinciples items={core_principles} />
      <MetroBasics data={metro_basics} />
      <PersonaBlock personas={personas} />
      <ScenarioList scenarios={scenarios} />
      <NeighborhoodNotes items={neighborhood_notes} />
      <FAQ items={faq} />
      <Checklist data={checklist} />
      <EmergencyPlaybook data={emergency_playbook} />
      <ToolsAndApps items={tools_and_apps} />
      <Etiquette data={etiquette} />
      <InternalLinks items={internal_links} />
      </div>

      <BookingCTA variant="full" text="Compare hotels near the LA Metro routes you plan to use" href="/destination/la/hotel?from=metro-safety-guide" label="See LA hotels" />
      <Footer />

    </>
    );
}
