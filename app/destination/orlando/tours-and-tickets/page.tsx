import OrlandoBookingsClient from "../bookings/orlandobookingsclient";
import ToursGuide from "../bookings/components/OrlandoEditorial/ToursGuide";
import { pageSchema } from "@/app/lib/authors";
export const metadata = { robots: { index: false, follow: true }, title: "Book Orlando Activities, Tours & Tickets", description: "Browse Orlando tours, attractions, and tickets.", alternates: { canonical: "https://www.travelsamericas.com/destination/orlando/tours-and-tickets" } };
export default function Page() {
 const page = { "@context": "https://schema.org", ...pageSchema({ name: "Book Orlando Activities, Tours & Tickets", description: "Browse Orlando tours, attractions and tickets, and plan your days.", url: "https://www.travelsamericas.com/destination/orlando/tours-and-tickets", datePublished: "2026-11-29", dateModified: "2026-11-29" }) };
 const breadcrumb = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "https://www.travelsamericas.com/" }, { "@type": "ListItem", position: 2, name: "Orlando", item: "https://www.travelsamericas.com/destination/orlando" }, { "@type": "ListItem", position: 3, name: "Book Orlando Activities, Tours & Tickets", item: "https://www.travelsamericas.com/destination/orlando/tours-and-tickets" }] };
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(page) }} /><OrlandoBookingsClient category="activities" editorial={<ToursGuide />} /></>;
}
