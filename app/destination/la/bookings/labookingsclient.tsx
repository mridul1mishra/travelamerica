"use client";

import BookingClient, { type CityBookingConfig } from "./components/BookingClient/BookingClient";
import FAQAccordion from "./components/FAQAccordion/FAQAccordion";
import faqData from "@/content/destination/la/booking/faq/faqsection.json";
import bookFlights from "@/content/cities/losangeles/booking/bookflights.json";
import thingsToDoData from "@/content/cities/losangeles/booking/thingstodo.json";
import { laHotelAreaPresets } from "@/app/lib/laHotelAreas";
import hotelFaqs from "@/content/cities/losangeles/hotel-faq.json";

const config: CityBookingConfig = {
  cityName: "Los Angeles",
  cityHref: "/destination/la",
  bookingHref: "/destination/la/hotel",
  headerImage: "/data/majorcities/losangeles/assets/losangeles.webp",
  bannerText: "Book your Los Angeles trip",
  pageTitle: "Book Your Los Angeles Trip",
  tabs: [
    { key: "flights", label: "Flights", icon: "plane" },
    { key: "hotels", label: "Hotels", icon: "hotel" },
    { key: "activities", label: "Things to Do", icon: "ticket" },
  ],
  tabRail: {
    flights: {
      nextStep: { label: "Next: book your hotel", toTab: "hotels" },
      guides: [
        { href: "/destination/la/things-to-do", label: "Top things to do in LA" },
        { href: "/destination/la/neighborhood-guide", label: "LA neighborhood guide" },
        { href: "/destination/la/la-metro-map", label: "Getting from LAX airport" },
      ],
    },
    hotels: {
      nextStep: { label: "Next: things to do in LA", toTab: "activities" },
      guides: [
        { href: "/destination/la/best-areas-to-stay", label: "Best areas to stay in LA" },
        { href: "/destination/la/neighborhood-guide", label: "Compare LA neighborhoods" },
        { href: "/destination/la/safety-guide", label: "LA safety guide" },
        { href: "/destination/la/is-la-safe-at-night", label: "Plan LA evenings and the hotel return" },
      ],
    },
    activities: {
      nextStep: { label: "Compare return flights", toTab: "flights" },
      guides: [
        { href: "/destination/la/things-to-do", label: "Full LA attractions guide" },
        { href: "/destination/la/landmark", label: "Top LA landmarks" },
        { href: "/destination/la/food", label: "Where to eat in LA" },
      ],
    },
  },
  relatedGroups: [
    {
      heading: "Plan",
      links: [
        { href: "/destination/la/things-to-do", label: "Top things to do in LA" },
        { href: "/destination/la/neighborhood-guide", label: "LA neighborhood guide" },
        { href: "/destination/la/best-areas-to-stay", label: "Best areas to stay" },
      ],
    },
    {
      heading: "Get around",
      links: [
        { href: "/destination/la/la-metro-map", label: "Getting from LAX airport" },
        { href: "/destination/la/itinerary", label: "4-day LA itinerary" },
        { href: "/destination/la/safety-guide", label: "LA safety guide" },
      ],
    },
    {
      heading: "Explore",
      links: [
        { href: "/destination/la/landmark", label: "Top LA landmarks" },
        { href: "/destination/la/food", label: "Where to eat in LA" },
        { href: "/destination/la/itinerary", label: "4-day LA itinerary" },
      ],
    },
  ],
  bookingTips: [
    {
      heading: "Airport",
      text: "Los Angeles is served by several airports. Check the transfer from the airport you choose to your hotel.",
    },
    {
      heading: "Transport",
      text: "Plan your transfers and daily trips by area, and check current transit and parking costs.",
    },
    {
      heading: "Hotels",
      text: "Hotel prices and fees vary by area and date, so compare the full price.",
    },
  ],
  flights: bookFlights as CityBookingConfig["flights"],
  flightSearchUrl: "https://www.anrdoezrs.net/click-101909153-17293132?url=https%3A%2F%2Fflights.booking.com%2Fflights%2F-LAX.CITY%2F%3Ftype%3DONEWAY%26adults%3D1%26cabinClass%3DECONOMY%26to%3DLAX.CITY%26sort%3DBEST",
  hotels: [],
  hotelListingHref: "/destination/la/hotel",
  hotelCount: 50,
  activities: thingsToDoData as CityBookingConfig["activities"],
};

type Category = "hotels" | "flights" | "activities";

const routes: Record<Category, string> = {
  hotels: "/destination/la/hotel",
  flights: "/destination/la/flight",
  activities: "/destination/la/tours-and-tickets",
};

const titles = {
  flights: "Compare Flights to Los Angeles",
  activities: "Book LA Activities, Tours & Tickets",
};

const intros = {
  flights: "Compare sample fares to Los Angeles and plan your airport transfer. Check current prices with the provider.",
  activities: "Browse LA tours, attractions, and tickets. Compare experiences by category and check availability with the provider.",
};

export default function LABookingsClient({ hotels, category = hotels ? "hotels" : "flights", editorial }: { hotels?: CityBookingConfig["hotels"]; category?: Category; editorial?: React.ReactNode }) {
  if (category === "hotels") return <BookingClient config={{ ...config, hotels: hotels ?? [], category: "hotels", onDemandGoogleRatings: true, bookingHref: routes.hotels,
    hotelAreaPresets: laHotelAreaPresets, bannerText: "Find your Los Angeles hotel",
    pageTitle: "Find Your Los Angeles Hotel",
    introText: "Choose a hotel base for your shows, dining, beach visit or event. Compare neighborhoods and check the return route. Sign in to check current prices with the provider.",
    bookingTips: [{ heading: "Location", text: "Match the hotel to your main destinations. Nearby on a map does not guarantee an easy final walk; confirm the entrance and transport." }],
    categoryRoutes: routes,
  }} editorialSection={editorial} faqSection={<FAQAccordion faqs={hotelFaqs} />} />;
  return <BookingClient config={{ ...config, category, categoryRoutes: routes, bookingHref: routes[category],
    bannerText: titles[category], pageTitle: titles[category], introText: intros[category],
    bookingTips: config.bookingTips?.filter(tip => tip.heading !== "Hotels"),
  }} editorialSection={editorial} faqSection={<FAQAccordion faqs={faqData} />} />;
}
