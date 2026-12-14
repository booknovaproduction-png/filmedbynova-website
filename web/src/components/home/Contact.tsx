import { Kit, kitHost } from "@/components/art/Kit";
import { BookLink } from "@/components/booking/BookingProvider";
import { SocialCue } from "@/components/site/SocialCue";
import { Arrow } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { site } from "@/data/site";
import { QuickEnquiry } from "./QuickEnquiry";
import styles from "./Contact.module.css";
import { Kicker } from "@/components/ui/Kicker";
import { Words } from "@/components/ui/Words";

/**
 * The last section: how to reach us and where the rest of the work lives.
 * Two columns show the short form in the open. One column swaps it for a button that opens it in the sheet.
 */
export function Contact() {
  return (
    <section id="contact" className="section">
      <div className={`wrap ${styles.grid} ${kitHost}`}>
        <Kit name="slate" label="Slate & shot list" place="contact" side="left" />
        <div>
          <Reveal>
            <Kicker>Get in touch</Kicker>
            <Words as="h2" className="h2">
              Let’s make <em>something good.</em>
            </Words>
            <p className="lede">Tell us what you’re making. One shoot, one event or something new every month.</p>
            <p className={styles.open}>
              <BookLink className="btn btn-primary" intent={{ mode: "ask" }} data-track="contact_ask">
                Send an enquiry <Arrow />
              </BookLink>
            </p>
            <p className={styles.reach}>
              <a className="tlink" href={`mailto:${site.email}?subject=Project%20enquiry`} data-track="email_click">
                {site.email}
              </a>
            </p>
          </Reveal>
          <SocialCue />
        </div>
        <Reveal className={styles.form} delay={120}>
          <QuickEnquiry />
        </Reveal>
      </div>
    </section>
  );
}
