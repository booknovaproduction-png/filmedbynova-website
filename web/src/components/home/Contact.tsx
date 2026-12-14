import { BookLink } from "@/components/booking/BookingProvider";
import { Arrow, InstagramIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { site } from "@/data/site";
import styles from "./Contact.module.css";

export function Contact() {
  return (
    <section id="contact" className="section">
      <Reveal className={`wrap ${styles.box}`}>
        <span className="kicker">Get in touch</span>
        <h2 className="h2">
          Let’s make <em>something good.</em>
        </h2>
        <p className="lede">Tell us what you’re making. One shoot, one event or something new every month. We reply within a day.</p>
        <div className={styles.actions}>
          <BookLink className="btn btn-primary" data-track="book_contact">
            Book a shoot <Arrow />
          </BookLink>
          <BookLink className="btn btn-ghost" intent={{ mode: "ask" }} data-track="ask_contact">
            Ask a question
          </BookLink>
        </div>
        <p className={styles.reach}>
          <a className="tlink quiet" href={`mailto:${site.email}?subject=Project%20enquiry`}>
            {site.email}
          </a>
          <a className={`tlink quiet ${styles.ig}`} href={site.instagram} target="_blank" rel="noopener">
            <InstagramIcon />
            {site.instagramHandle}
          </a>
        </p>
      </Reveal>
    </section>
  );
}
