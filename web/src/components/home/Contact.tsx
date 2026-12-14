import { SocialCue } from "@/components/site/SocialCue";
import { Reveal } from "@/components/ui/Reveal";
import { site } from "@/data/site";
import { QuickEnquiry } from "./QuickEnquiry";
import styles from "./Contact.module.css";

/** The last section: how to reach us, where the rest of the work lives, and a short form. */
export function Contact() {
  return (
    <section id="contact" className="section">
      <div className={`wrap ${styles.grid}`}>
        <div>
          <Reveal>
            <span className="kicker">Get in touch</span>
            <h2 className="h2">
              Let’s make <em>something good.</em>
            </h2>
            <p className="lede">Tell us what you’re making. One shoot, one event or something new every month. We reply within a day.</p>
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
