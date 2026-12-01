/**
 * Given a booking CTA link to a city's hotel or flight page, returns the
 * matching link to the other one, so guide pages always offer both.
 * Keeps the `from` parameter so analytics still knows which guide sent the click.
 */
export type CompanionBookingLink = {
  href: string;
  label: string;
  bookingType: "flight" | "hotel";
};

const BOOKING_PATH = /^\/destination\/([a-z]+)\/(hotel|flight)(?=[/?#]|$)/;

export function companionBookingLink(href: string): CompanionBookingLink | null {
  const match = href.match(BOOKING_PATH);
  if (!match) return null;

  const [, city, kind] = match;
  const query = href.split("?")[1]?.split("#")[0] ?? "";
  const from = new URLSearchParams(query).get("from");
  const bookingType = kind === "hotel" ? "flight" : "hotel";
  const suffix = from ? `?${new URLSearchParams({ from }).toString()}` : "";

  return {
    href: `/destination/${city}/${bookingType}${suffix}`,
    label: bookingType === "flight" ? "Compare flights" : "See hotels",
    bookingType,
  };
}
