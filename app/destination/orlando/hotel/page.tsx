import { getCityHotels } from "@/app/lib/hotels";
import HotelClient from "../bookings/orlandobookingsclient";
import HotelGuide from "../bookings/components/OrlandoEditorial/HotelGuide";
import { pageSchema } from "@/app/lib/authors";
// Hotel data is cached in app/lib/hotels.ts; regenerate the page at most once a day.
export const revalidate = 86400;
export const metadata = { title: "Find Your Orlando Hotel", description: "Browse Orlando hotels and sign in to check current prices with the provider.", alternates: { canonical: "https://www.travelsamericas.com/destination/orlando/hotel" } };
export default async function Page() {
  const hotels = await getCityHotels("orlando");
  const page = { "@context": "https://schema.org", ...pageSchema({ name: "Find Your Orlando Hotel", description: "Browse Orlando hotels by area and plan the real cost of your stay.", url: "https://www.travelsamericas.com/destination/orlando/hotel", datePublished: "2026-11-29", dateModified: "2026-11-29" }) };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(page) }} /><HotelClient hotels={hotels} editorial={<HotelGuide />} /></>;
}
