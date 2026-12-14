import { Kit, kitHost } from "@/components/art/Kit";
import { BookLink } from "@/components/booking/BookingProvider";
import { Reveal } from "@/components/ui/Reveal";
import { faq } from "@/data/faq";
import { FaqList } from "./FaqList";
import styles from "./Faq.module.css";

export function Faq() {
  return (
    <section id="faq" className="section">
      <div className={`wrap ${styles.grid}`}>
        <div className={`${styles.head} ${kitHost}`}>
          <Reveal>
          <span className="kicker">FAQ</span>
          <h2 className="h2">
            Fair questions, <em>plain answers.</em>
          </h2>
          <p className="lede">
            Wondering about something else?{" "}
            <BookLink className="tlink" intent={{ mode: "ask" }}>
              Ask us
            </BookLink>{" "}
            and we’ll write back within a day.
          </p>
          </Reveal>
          <Kit name="audio" label="Audio" place="faq" />
        </div>
        <FaqList items={faq} first={4} />
      </div>
    </section>
  );
}
