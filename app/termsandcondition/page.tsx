import Image from "next/image";
import Footer from "../components/Header/Footer/footer";
import SimpleHeader from "../components/Header/SimpleHeader";
import styles from "../termsandcondition/termsstyles.module.css";

const termsPageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "name": "Terms and Conditions",
  "url": "https://www.travelsamericas.com/termsandcondition",
  "description": "Terms and Conditions for using Travels Americas, outlining rules, disclaimers, and user responsibilities.",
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
  title: "Terms of Service | Travels Americas",
  description: "Terms and conditions for using Travels Americas — rules, disclaimers, and user responsibilities for our travel content.",
  alternates: {
    canonical: "https://www.travelsamericas.com/termsandcondition",
  },
};

export default function TermsPage() {
return (
<>
<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(termsPageSchema) }} />
<SimpleHeader />
 <main className={styles.container}>
      <section className={styles.banner}>
        <Image className={styles.imagebanner} src="/data/terms-and-condition.webp" alt="Terms of service banner" width={1200} height={400} />
        <h1 className={styles.bannerText}>Terms of Service — Travels Americas</h1>
      </section>

      {/* Terms content (example first sections). Replace with your final terms. */}
      <article className={`prose ${styles.prose}`} aria-label="Terms and conditions">
        <h2>1. Nature of Service</h2>
        <p>This Site is operated by Travel Americas India Pvt. Ltd, 702 Parth Apartment, Sector 55, Gurgaon, India - 122011. It provides travel-related information, guides, reviews, and affiliate recommendations for flights, hotels, transport, and attractions. We do not sell travel services directly and are not travel agency.</p>

        <h2>2. Intended Audience, Governing Law & Courts</h2>
        <p>This Site is intended for users located in the United States. We make no claims that its content is appropriate or lawful in other countries, and if you access it from elsewhere you are responsible for following your local laws. These Terms are governed by the laws of India. Subject to any rights you have under consumer protection laws that apply to you where you live, the courts at Gurugram, Haryana, India have jurisdiction over disputes arising from these Terms or your use of the Site.</p>

        <h2>3. No Professional or Booking Advice</h2>
        <p>All content is provided for informational purposes only and should not be relied upon as professional, legal, financial, or booking advice. We do not guarantee accuracy or timeliness.</p>

        <h2>4. Third-Party Services</h2>
        <p>Any bookings, cancellations, disputes, or services obtained through third parties are governed by those providers’ terms. We are not responsible for delays, damages, losses, or refunds arising from third-party services.</p>
        <p>Use of the Google Maps hotel ratings feature is also subject to the <a href="https://maps.google.com/help/terms_maps/" target="_blank" rel="noopener noreferrer">Google Maps/Google Earth Additional Terms of Service</a>, which are incorporated into these terms for that feature.</p>
        <h2>5. User Conduct</h2>
        <p>You agree not to:</p>
            <ul>
                <li>Use the Site for any unlawful purpose</li>
                <li>Scrape, copy, or reproduce content without permission</li>
                <li>Interfere with Site functionality or security</li>
            </ul>
        <h2>6. Intellectual Property</h2>
        <p>All Site content is owned or licensed by us. You may not copy, reproduce, modify, or distribute without prior written consent.</p>
        <h2>7. Disclaimer of Warranties</h2>        
        <p>The Site is provided “AS IS” and “AS AVAILABLE” without any express or implied warranties, including fitness for a particular purpose or non-infringement.</p>
        <h2>8. Limitation of liability</h2>
        <p>To the fullest extent permitted by applicable law, we are not liable for any direct, indirect, incidental, consequential, or punitive damages arising from your use of the Site or reliance on any information.</p>
        <h2>9. Travel Guide Emails</h2>
        <p>By creating an account on the Site, you ask us to email you a free travel guide followed by a short series of travel guide emails. You can unsubscribe at any time using the link in any of these emails; this stops the emails and does not delete your account. See our Privacy Policy for how we handle your email address and signup details.</p>
        <h2>10. Contact Us</h2>
        <p>Travel Americas India Pvt. Ltd, 702 Parth Apartment, Sector 55, Gurgaon, India - 122011.</p>
        <p>Email: info@travelsamericas.com</p>

      </article>
    </main>
<Footer />
</>
)
}
