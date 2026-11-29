import { getCityHotels } from "@/app/lib/hotels";
import HotelClient from "../bookings/labookingsclient";
import HotelGuide from "../bookings/components/LAEditorial/HotelGuide";
import { pageSchema } from "@/app/lib/authors";
// Hotel data is cached in app/lib/hotels.ts; regenerate the page at most once a day.
export const revalidate = 86400;
export const metadata = { title: "Los Angeles Hotels by Neighborhood | Travels Americas", description: "Compare LA hotels by neighborhood and your travel plans, from Hollywood shows to Downtown events and Venice stays. Sign in to check current prices.", alternates: { canonical: "https://www.travelsamericas.com/destination/la/hotel" } };
export default async function Page() {
  const hotels = await getCityHotels("la");
  const breadcrumb = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.travelsamericas.com/" },
    { "@type": "ListItem", position: 2, name: "Los Angeles", item: "https://www.travelsamericas.com/destination/la" },
    { "@type": "ListItem", position: 3, name: "Find Your Los Angeles Hotel", item: "https://www.travelsamericas.com/destination/la/hotel" },
  ] };
  const page = { "@context": "https://schema.org", ...pageSchema({ name: "Find Your Los Angeles Hotel", description: "Browse Los Angeles hotels by neighborhood and plan the real cost of your stay.", url: "https://www.travelsamericas.com/destination/la/hotel", datePublished: "2026-11-29", dateModified: "2026-11-29" }) };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(page) }} /><HotelClient hotels={hotels} editorial={<HotelGuide />} /></>;
}
