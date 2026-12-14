import { BookLink } from "@/components/booking/BookingProvider";
import { Arrow } from "@/components/ui/icons";
import styles from "./PriceNote.module.css";

export interface PriceNoteProps {
  /** The small print under a price list. */
  note: string;
  /** Where the link sits, for analytics: "pricing" or a service page's slug. */
  label: string;
}

/** The small print under a price list, with the way out for anyone no package fits. */
export function PriceNote({ note, label }: PriceNoteProps) {
  return (
    <div className={styles.note}>
      <p>{note}</p>
      <BookLink className="tlink" intent={{ need: "other" }} data-track="cta_quote" data-label={label}>
        Nothing fits? Ask for a custom quote <Arrow />
      </BookLink>
    </div>
  );
}
