import { companionBookingLink } from "@/app/lib/companionBookingLink";
import styles from "./CompanionBookingLink.module.css";

interface CompanionBookingLinkProps {
  /** The primary CTA's href (a city hotel or flight page). */
  href: string;
  variant: "slim" | "full";
  placement?: string;
}

/** Second button beside a booking CTA: flights next to hotels, or hotels next to flights. */
export default function CompanionBookingLink({ href, variant, placement }: CompanionBookingLinkProps) {
  const link = companionBookingLink(href);
  if (!link) return null;

  return (
    <a
      href={link.href}
      aria-label={link.label}
      className={variant === "slim" ? styles.slim : styles.full}
      data-booking-type={link.bookingType}
      data-track="booking_cta"
      data-cta-label={link.label}
      data-cta-variant={variant}
      data-cta-placement={placement ?? (variant === "slim" ? "inline" : "footer")}
    >
      {link.label}
    </a>
  );
}
