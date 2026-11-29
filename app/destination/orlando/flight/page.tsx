import OrlandoBookingsClient from "../bookings/orlandobookingsclient";
import FlightGuide from "../bookings/components/OrlandoEditorial/FlightGuide";
import { pageSchema } from "@/app/lib/authors";
export const dynamic = "force-dynamic";
export const metadata = { title: "Compare Flights to Orlando", description: "Compare Orlando flights and plan your airport transfer.", alternates: { canonical: "https://www.travelsamericas.com/destination/orlando/flight" } };
export default function Page() {
 const page = { "@context": "https://schema.org", ...pageSchema({ name: "Compare Flights to Orlando", description: "Compare Orlando flights and plan your airport transfer.", url: "https://www.travelsamericas.com/destination/orlando/flight", datePublished: "2026-11-29", dateModified: "2026-11-29" }) };
 const breadcrumb = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "https://www.travelsamericas.com/" }, { "@type": "ListItem", position: 2, name: "Orlando", item: "https://www.travelsamericas.com/destination/orlando" }, { "@type": "ListItem", position: 3, name: "Compare Flights to Orlando", item: "https://www.travelsamericas.com/destination/orlando/flight" }] };
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(page) }} /><OrlandoBookingsClient category="flights" editorial={<FlightGuide />} /></>;
}
