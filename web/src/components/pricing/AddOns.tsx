import { addOns, type AddOnGroup } from "@/data/pricing";
import styles from "./AddOns.module.css";

export interface AddOnsProps {
  /** Defaults to every add-on in data/pricing.ts. */
  groups?: AddOnGroup[];
  /** Heading level for the group names: 3 when the list sits under an h2, 4 under an h3. */
  level?: 3 | 4;
}

/** The extras that can be added to a package, with what each one costs. */
export function AddOns({ groups = addOns, level = 3 }: AddOnsProps) {
  const Heading = level === 3 ? "h3" : "h4";

  return (
    <div className={styles.grid}>
      {groups.map((group) => (
        <div key={group.title}>
          <Heading className={styles.title}>{group.title}</Heading>
          <ul className={styles.items}>
            {group.items.map((item) => (
              <li key={item.name}>
                <span>{item.name}</span> <b>{item.price}</b>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
