import { Fragment } from "react";
import { BookLink } from "@/components/booking/BookingProvider";
import { Arrow } from "@/components/ui/icons";
import type { Need, PriceGroup, Tier } from "@/data/pricing";
import styles from "./PriceList.module.css";

export interface PriceListProps {
  /** One entry of the catalog in data/pricing.ts. */
  need: Need;
  /** Heading level for the group names: 3 when the list sits under an h2, 4 under an h3. */
  level?: 3 | 4;
}

const perPerson = (tier: Tier) => tier.small.includes("person");

/**
 * The catalog files a per-person price with the photo packages. On the page it is an add-on
 * to a session, so it gets a group of its own, as it has always had.
 */
function shownGroups(groups: PriceGroup[]): PriceGroup[] {
  return groups.flatMap((group) => {
    const extras = group.tiers.filter(perPerson);
    if (extras.length === 0 || extras.length === group.tiers.length) return [group];
    return [
      { ...group, tiers: group.tiers.filter((t) => !perPerson(t)) },
      { ...group, kind: "Add-on", desc: "For offices and teams", tiers: extras },
    ];
  });
}

function marker(tier: Tier): string {
  if (tier.pop) return "Most popular";
  return tier.save ? `Save ${tier.save}` : "";
}

function rowLabel(tier: Tier): string {
  if (perPerson(tier)) return `Ask about ${tier.name.toLowerCase()}, ${tier.price} per person`;
  return `Book ${tier.value}, ${tier.price}${tier.small ? ` ${tier.small}` : ""}`;
}

/** Every package of one need, group by group. Each row opens a booking request for that package. */
export function PriceList({ need, level = 3 }: PriceListProps) {
  const Heading = level === 3 ? "h3" : "h4";

  return (
    <div className={styles.list}>
      {shownGroups(need.groups).map((group) => (
        <div key={`${group.kind} ${group.tiers[0]?.value ?? ""}`} className={styles.group}>
          <div className={styles.head}>
            <Heading className={styles.kind}>{group.kind}</Heading>
            <p className={styles.desc}>{group.desc}</p>
          </div>
          <ul className={styles.rows}>
            {group.tiers.map((tier) => {
              const mark = marker(tier);
              return (
                <li key={tier.value}>
                  <BookLink className={styles.row} intent={{ pkg: tier.value }} aria-label={rowLabel(tier)} data-track="book_package" data-label={tier.value}>
                    <span className={styles.name}>
                      {tier.name}
                      {mark ? <span className={styles.mark}>{mark}</span> : null}
                    </span>
                    <span className={styles.bullets}>
                      {tier.bullets.map((bullet, i) => (
                        <Fragment key={bullet}>
                          {i > 0 ? <span className={styles.dot}> · </span> : null}
                          <span className={styles.bullet}>{bullet}</span>
                        </Fragment>
                      ))}
                    </span>
                    <span className={styles.price}>
                      {tier.price}
                      {tier.small ? <small> {tier.small}</small> : null}
                    </span>
                    <span className={styles.go} aria-hidden="true">
                      <span className={styles.verb}>{perPerson(tier) ? "Ask" : "Book"}</span>
                      <Arrow />
                    </span>
                  </BookLink>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
