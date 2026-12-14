import { Kit, kitHost } from "@/components/art/Kit";
import { BookLink } from "@/components/booking/BookingProvider";
import { Reveal } from "@/components/ui/Reveal";
import { faq } from "@/data/faq";
import { FaqList } from "./FaqList";
import styles from "./Faq.module.css";
import { Kicker } from "@/components/ui/Kicker";
import { Words } from "@/components/ui/Words";

export function Faq() {
  return (
    <section id="faq" className="section">
      <div className={`wrap ${styles.grid}`}>
        <div className={`${styles.head} ${kitHost}`}>
          <Reveal>
            <Kicker>FAQ</Kicker>
            <Words as="h2" className="h2">
              Fair questions, <em>plain answers.</em>
            </Words>
            <p className="lede">
              Wondering about something else?{" "}
              <BookLink className="tlink" intent={{ mode: "ask" }}>
                Ask us
              </BookLink>
              .
            </p>
          </Reveal>
          <Kit name="audio" label="Audio" place="faq" side="right" />
        </div>
        <FaqList items={faq} first={4} />
      </div>
    </section>
  );
}
