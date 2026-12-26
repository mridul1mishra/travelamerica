import Image from "next/image";
import { visitRetentionDays } from "@/app/lib/visit-log";
import Footer from "../components/Header/Footer/footer";
import SimpleHeader from "../components/Header/SimpleHeader";
import styles from "./privacy.module.css";

const privacyPageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "name": "Privacy Policy",
  "url": "https://www.travelsamericas.com/privacy",
  "description": "Privacy Policy for Travels Americas, explaining how user data is collected, used, and protected.",
  "mainEntity": {
    "@type": "Organization",
    "name": "Travels Americas",
    "url": "https://www.travelsamericas.com",
    "logo": "https://www.travelsamericas.com/_next/image?url=%2Fdata%2Flogo3.png&w=3840&q=75",
    "legalName": "Travel Americas India Pvt. Ltd",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "702 Parth Apartment, Sector 55",
      "addressLocality": "Gurgaon",
      "postalCode": "122011",
      "addressCountry": "IN",
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "Customer Support",
      "email": "info@travelsamericas.com",
    },
  },
  "isPartOf": {
    "@type": "WebSite",
    "name": "Travels Americas",
    "url": "https://www.travelsamericas.com",
  },
};

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Travels Americas",
  description: "Privacy policy for Travels Americas — how we collect, use, and protect your data on our travel guides site.",
  alternates: {
    canonical: "https://www.travelsamericas.com/privacy",
  },
};

export default function PrivacyPage() {
return (
<>
<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(privacyPageSchema) }} />
<SimpleHeader />
 <main className={styles.container}>
      <section className={styles.banner}>
        <Image className={styles.imagebanner} src="/data/majorcities/orlando/assets/privacybolicybanner.webp" alt="Privacy policy banner" width={1200} height={400} />
        <h1 className={styles.bannerText}>Privacy Policy</h1>
      </section>

      {/* Terms content (example first sections). Replace with your final terms. */}
      <article className={`prose ${styles.prose}`} aria-label="Privacy policy">
        <p><strong>Effective Date:</strong> December 24, 2026</p>
        <div className={styles.list}>
        <h2>1. Information we collect</h2>
        <p>When you register or sign in, we collect your name, email address, its verification status, the IP address you registered from, and session records (including the IP address and browser used to sign in) to provide account access and protect accounts from abuse. You may also provide an optional phone number for your account profile; it is not used for SMS sign-in or marketing. Passwords are stored as secure hashes, rather than readable passwords. We send temporary email verification, sign-in, and password reset codes through our email provider, SMTP2GO. <strong>Travel guide emails.</strong> When you create an account, we email you a free travel guide followed by a short series of travel guide emails, as stated on the registration form. We store when you agreed to this, which page you signed up from and the IP address you signed up from. Every guide email includes an unsubscribe link; unsubscribing stops these emails and does not delete your account. Members who registered before November 28, 2026 do not receive these emails unless they request a guide. We also collect</p>
        <ul>
            <li>Information automatically collected
            <ul>
                <li>IP address, browser type, device type</li>
                <li>Pages visited, time spent, referring URL</li>
                <li>Cookies and analytics data</li>
            </ul></li>
            <li>Information from third-party services
            <ul>
                <li>Affiliate networks (e.g., Booking.com, Expedia, airlines)</li>
                <li>Analytics providers (e.g., Google Analytics)</li>
                <li>Advertising platforms (e.g., Google Ads)</li>
            </ul></li>
        </ul>
        </div>
        <div className={styles.list}>
            <h2>2. Use of information</h2>
            <p>We use collected information to:</p>
            <ul>
                <li>Provide and improve content and Site functionality</li>
                <li>Measure engagement and traffic patterns</li>
                <li>Monitor and prevent fraud or abuse</li>
                <li>Track conversions for affiliate partnerships</li>
                <li>Show advertising through Google AdSense</li>
            </ul>
            <p>We do not sell or rent personal information.</p>
            <p><strong>Visit logs.</strong> When you view pages on this Site, we record your IP address, your approximate location derived from it (country and city), browser user agent, the page visited, the page that referred you to it (if your browser sends one) and the time of the visit. We use these records to detect automated traffic, bots and abuse, and to understand how our guides are used. They are stored with our hosting and data storage providers (Vercel and Upstash) for {visitRetentionDays()} {visitRetentionDays() === 1 ? "day" : "days"}, and we keep a private copy for our own analytics. They are not sold, shared or used for advertising. If you are signed in, these records and the guides and hotel prices you request are also linked to your member account, and we use them to choose which travel guides and hotels to show and send you.</p>
            <p><strong>Links in our emails.</strong> Links to this Site in the guide and follow-up emails we send members carry a code that identifies your member account and the email the link came from. When you click one, we record that you visited from that email, and the pages you view in the next two hours are linked to your member account even if you are not signed in. We use this only to understand which emails are useful to you; it never signs you in. You can stop these emails at any time with the unsubscribe link in each one.</p>
        </div>
        <div className={styles.list}>
            <h2>3. Cookies and Tracking technologies</h2>
            <p>We use cookies, pixels, and similar technologies to:</p>
            <ul>
                <li>Remember user preferences</li>
                <li>Keep you signed in with an account session cookie</li>
                <li>Link the pages you view to your member account for two hours after you click a link in one of our emails (analytics only)</li>
                <li>Track affiliate referrals</li>
                <li>Analyze usage through analytics tools</li>
            </ul>
            <p>You may disable cookies through your browser settings, but some features may not function properly.</p>
            <p><strong>Advertising.</strong> We use Google AdSense to show ads on this Site. Google and its partners, as third-party vendors, use cookies and similar technologies to serve ads based on your visits to this Site and other websites. Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visit to this Site and/or other sites on the Internet.</p>
            <p>If you visit from the European Economic Area, the United Kingdom or Switzerland, we show a consent message through Google&apos;s consent management tool before advertising cookies are used. You can accept, decline or manage your choices there, and you can change your choice later through the privacy and cookie settings link when it is available on the page.</p>
            <p>You can opt out of personalized advertising by visiting <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>, or opt out of some third-party vendors&apos; use of cookies for personalized advertising at <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer">aboutads.info</a>. To learn how Google uses data from sites that use its services, see <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses information from sites or apps that use our services</a>.</p>
        </div>
        <div>
            <h2>4. Third Party links</h2>
            <p>This Site contains links to third-party travel providers. We are not responsible for their content, security, or privacy practices. You should review each provider’s own privacy policy before submitting information.</p>
            <p>When you choose to view a hotel’s Google rating, we use Cloudflare Turnstile to check for automated traffic and request the rating and review count from Google Maps. Turnstile processes browser and device signals for this check. We retain hashed network identifiers and request counters temporarily to limit abuse; we do not save Google ratings or review counts in our database.</p>
            <p>Google Maps features are governed by the <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google Privacy Policy</a>, which is incorporated into this policy for those features. Learn how <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare handles personal information</a>.</p>
        </div>
        <div>
            <h2>5. Data Security</h2>
            <p>We use commercially reasonable safeguards to protect collected data. However, no method of transmission or storage is 100% secure, and we cannot guarantee absolute security.</p>
        </div>
        <div>
            <h2>6. Children’s Privacy (COPPA)</h2>
            <p>This Site is not directed to children under 13, and we do not knowingly collect data from children under 13. If you believe a child has submitted information, contact us to request deletion.</p>
        </div>
        <div>
            <h2>7. Governing Law</h2>
            <p>This Policy is governed by the laws of India, without limiting any rights you have under privacy laws that apply to you where you live. This Site is intended for users located in the United States. If you access it from elsewhere, you are responsible for following your local laws.</p>
        </div>
        <div>
            <h2>8. Policy Updates</h2>
            <p>We may update this Policy from time to time. The “Effective Date” at the top indicates the most recent revision.</p>
        </div>
        <div>
            <h2>9. Contact Us</h2>
            <p>This Site is operated by Travel Americas India Pvt. Ltd, 702 Parth Apartment, Sector 55, Gurgaon, India - 122011.</p>
            <p>Email: info@travelsamericas.com</p>
        </div>

      </article>
    </main>
<Footer />
</>
)
}
