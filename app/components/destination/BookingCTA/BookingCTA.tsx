import styles from "./BookingCTA.module.css";
import CompanionBookingLink from "@/app/components/destination/BookingCTA/CompanionBookingLink";

export interface BookingCTAProps {
  text: string;
  href: string;
  label: string;
  variant?: "slim" | "full";
  headline?: string;
}

export default function BookingCTA({
  text,
  href,
  label,
  variant = "full",
  headline = "Ready to book your trip?",
}: BookingCTAProps) {
  if (variant === "slim") {
    return (
      <div className={styles.slim}>
        <span className={styles.slimText}>{text}</span>
        <a
          href={href}
          aria-label={label}
          className={styles.slimButton}
          data-track="booking_cta"
          data-cta-label={label}
          data-cta-variant={variant}
          data-cta-placement="inline"
        >
          {label}
        </a>
        <CompanionBookingLink href={href} variant="slim" />
      </div>
    );
  }

  return (
    <div className={styles.full}>
      <div className={styles.fullInner}>
        <h2 className={styles.fullHeadline}>{headline}</h2>
        <p className={styles.fullText}>{text}</p>
        <a
          href={href}
          aria-label={label}
          className={styles.fullButton}
          data-track="booking_cta"
          data-cta-label={label}
          data-cta-variant={variant}
          data-cta-placement="footer"
        >
          {label}
        </a>
        <CompanionBookingLink href={href} variant="full" />
      </div>
    </div>
  );
}
