import Link from "next/link";
import { Arrow } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { catalog, fromPrice, servicePageFor, type Need } from "@/data/pricing";
import styles from "./Services.module.css";
import { Kit, kitHost } from "@/components/art/Kit";

/** "Video · Photo · Bundle · Monthly", read from the price list so it cannot drift. */
function offered(need: Need): string {
  const names: Record<string, string> = { video: "Video", photo: "Photo", both: "Video + photo bundle", monthly: "Monthly" };
  return [...new Set(need.groups.map((g) => names[g.medium] ?? g.kind))].join(" · ");
}

/** The homepage keeps prices short: one line per kind of shoot, each leading to its full page. */
export function Services() {
  return (
    <section id="pricing" className="section">
      <div className={`wrap ${kitHost}`}>
        <Kit name="slate" label="Slate & shot list" />
        <Reveal className="section-head">
          <span className="kicker">Pricing</span>
          <h2 className="h2">
            Every price, <em>in plain sight.</em>
          </h2>
        </Reveal>

        <Reveal as="ul" className={styles.list}>
          {catalog.map((need) => (
            <li key={need.id}>
              <Link className={styles.row} href={`/${servicePageFor[need.id].slug}`} data-track="svc_page" data-label={need.id}>
                <span className={styles.name}>{need.label}</span>
                <span className={styles.what}>{offered(need)}</span>
                <span className={styles.price}>
                  <small>from</small> {fromPrice(need.id)}
                </span>
                <span className={styles.go} aria-hidden="true">
                  <Arrow />
                </span>
              </Link>
            </li>
          ))}
        </Reveal>

        <div className={styles.foot}>
          <Link className="btn btn-ghost" href="/pricing">
            See every package <Arrow />
          </Link>
          <p className="note">Prices are in Canadian dollars.</p>
        </div>
      </div>
    </section>
  );
}
