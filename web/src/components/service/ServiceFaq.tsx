import { Kit, kitHost } from "@/components/art/Kit";
import { BookLink } from "@/components/booking/BookingProvider";
import { ChevronIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import type { Question } from "@/data/faq";
import styles from "./ServiceFaq.module.css";
import { Kicker } from "@/components/ui/Kicker";
import { Words } from "@/components/ui/Words";

/** The questions people ask about this service. Native details, so they open with JavaScript off. */
export function ServiceFaq({ questions }: { questions: Question[] }) {
  return (
    <section className="section" id="faq">
      <div className={`wrap ${styles.cols}`}>
        <div className={`${styles.head} ${kitHost}`}>
          <Reveal>
            <Kicker>FAQ</Kicker>
            <Words as="h2" className="h2">
              Fair questions, <em>plain answers.</em>
            </Words>
            <p className={styles.ask}>
              Wondering about something else?{" "}
              <BookLink
                className="tlink"
                intent={{ mode: "ask" }}
                data-track="faq_ask"
              >
                Ask us
              </BookLink>
              .
            </p>
          </Reveal>
          <Kit name="audio" label="Audio" place="faq" side="right" />
        </div>
        <div className={styles.list}>
          {questions.map((item, i) => (
            <details key={item.q} className={styles.item} open={i === 0}>
              <summary>
                <span>{item.q}</span>
                <ChevronIcon className={styles.chevron} />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
