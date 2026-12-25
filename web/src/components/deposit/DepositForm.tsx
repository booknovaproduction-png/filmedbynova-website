"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Arrow, InstagramIcon } from "@/components/ui/icons";
import { site } from "@/data/site";
import { clearPending } from "@/components/booking/flow";
import { CUSTOM, depositState, money, optionGroups, readQuery } from "./quote";
import styles from "./DepositForm.module.css";

const noChange = () => () => {};

/**
 * The deposit form. The link on a quote can fill it in:
 * ?package=<exact package name>, ?amount=450, &email=, &ref= and ?paid=1 once Stripe sends the client back.
 * The address is read in the browser, because the site is exported as static files.
 */
export function DepositForm() {
  const search = useSyncExternalStore(
    noChange,
    () => window.location.search,
    () => "",
  );
  const query = useMemo(() => readQuery(search), [search]);
  // What the client has changed by hand. Anything untouched comes from the link.
  const [typed, setTyped] = useState<{ pkg?: string; amount?: string; email?: string }>({});
  const amountField = useRef<HTMLInputElement>(null);

  const pkg = typed.pkg ?? query.pkg;
  const amount = typed.amount ?? query.amount;
  const email = typed.email ?? query.email;
  const custom = pkg === CUSTOM;
  const state = depositState({ pkg, amount, email, ref: query.ref });
  const { rows } = state;
  const live = state.deposit !== null && state.link !== "";
  const hasSummary = rows.price !== null || rows.hst !== null || rows.deposit !== null || rows.balance !== null;

  if (query.paid) {
    return (
      <div className={`${styles.card} ${styles.done}`}>
        <svg className={styles.mark} viewBox="25.5 30 61.3 61" aria-hidden="true">
          <circle cx="56.16" cy="60.48" r="29.5" fill="none" stroke="currentColor" />
          <path
            fill="currentColor"
            d="M56.16 39.48C53.36 57.68 53.36 57.68 35.16 60.48C53.36 63.28 53.36 63.28 56.16 81.48C58.96 63.28 58.96 63.28 77.16 60.48C58.96 57.68 58.96 57.68 56.16 39.48Z"
          />
        </svg>
        <h2>Thank you.</h2>
        <p>Your deposit went through. Stripe sends the receipt to your email.</p>
        <ol>
          <li>We confirm your date by email.</li>
          <li>Then we plan the shoot with you.</li>
        </ol>
        <div className={styles.doneActions}>
          <Link className="btn btn-primary" href="/#work">
            See our work
          </Link>
          <a className={styles.social} href={site.instagram} target="_blank" rel="noopener" aria-label="Follow Filmed by Nova on Instagram">
            <InstagramIcon />
          </a>
        </div>
      </div>
    );
  }

  return (
    <form
      className={styles.card}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!live) return;
        clearPending();
        window.location.href = state.link;
      }}
    >
      <label className="field">
        <span>Package on your quote</span>
        <select
          name="Package"
          value={pkg}
          onChange={(e) => {
            const value = e.target.value;
            // Show the amount field before moving to it, in the same tap, so the phone keyboard opens.
            flushSync(() => setTyped((t) => ({ ...t, pkg: value })));
            if (value === CUSTOM) amountField.current?.focus();
          }}
        >
          <option value="">Choose your package</option>
          {optionGroups.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </optgroup>
          ))}
          <option value={CUSTOM}>Something else on my quote</option>
        </select>
      </label>

      <label className={`field${state.badAmount ? " err" : ""}`} hidden={!custom}>
        <span>
          Deposit amount on your quote <small>(Canadian dollars)</small>
        </span>
        <input
          ref={amountField}
          name="Amount"
          type="text"
          inputMode="decimal"
          placeholder="e.g. 450"
          autoComplete="off"
          value={amount}
          aria-invalid={state.badAmount}
          aria-describedby={state.badAmount ? "deposit-amount-msg" : undefined}
          onChange={(e) => setTyped((t) => ({ ...t, amount: e.target.value }))}
        />
        <em id="deposit-amount-msg">Enter the deposit amount from your quote.</em>
      </label>

      <label className="field">
        <span>
          Email for your receipt <small>(optional)</small>
        </span>
        <input name="Email" type="email" placeholder="you@email.com" autoComplete="email" value={email} onChange={(e) => setTyped((t) => ({ ...t, email: e.target.value }))} />
      </label>

      <dl className={styles.sum} hidden={!hasSummary} aria-live="polite">
        {rows.price !== null && (
          <div>
            <dt>Package price</dt>
            <dd>{rows.price}</dd>
          </div>
        )}
        {rows.hst !== null && (
          <div>
            <dt>HST</dt>
            <dd>{rows.hst}</dd>
          </div>
        )}
        {rows.deposit !== null && (
          <div className={styles.due}>
            <dt>Deposit today</dt>
            <dd>{rows.deposit}</dd>
          </div>
        )}
        {rows.balance !== null && (
          <div>
            <dt>Balance after the deposit</dt>
            <dd>{rows.balance}</dd>
          </div>
        )}
      </dl>

      <div className={styles.actions}>
        <a
          className={`btn btn-primary ${styles.pay}`}
          href={live ? state.link : "#"}
          aria-disabled={!live}
          data-track="deposit_pay"
          data-label={state.deposit !== null ? state.ref : ""}
          onClick={(e) => {
            if (!live) e.preventDefault();
            else clearPending(); // paying a quote, not an unfinished booking
          }}
        >
          {state.deposit !== null ? `Pay ${money(state.deposit)} deposit` : "Pay deposit"}
          <Arrow />
        </a>
      </div>

      {/* Both notes are in the page. With JavaScript off the first one shows, as it did on the old site. */}
      <p className={`${styles.fine}${state.notSetUp ? ` ${styles.scriptOff}` : ""}`}>You pay on Stripe’s secure page. We never see your card number.</p>
      {state.notSetUp && (
        <div className={`${styles.info} ${styles.scriptOn}`} role="status">
          Online payment isn’t switched on yet. Reply to your quote email and we’ll send you a payment link.
        </div>
      )}
      <noscript>
        <div className={styles.info}>To pay your deposit, reply to your quote email and we’ll send you a payment link.</div>
      </noscript>
    </form>
  );
}
