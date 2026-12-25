"use client";

import Link from "next/link";
import { Fragment, useEffect, useId, useLayoutEffect, useReducer, useRef, useState } from "react";
import { ChevronIcon, CloseIcon, InstagramIcon } from "@/components/ui/icons";
import { catalog, depositFor } from "@/data/pricing";
import { site } from "@/data/site";
import { track } from "@/lib/track";
import { formSubject, submitForm } from "@/lib/web3forms";
import type { BookingIntent } from "./BookingProvider";
import { AskForm, BookForm } from "./RequestForm";
import {
  BOOK_EVENT,
  clearPending,
  initialFlow,
  intentFromSearch,
  loadPackage,
  loadPending,
  needOf,
  priceLabel,
  reduce,
  savePackage,
  tierOf,
} from "./flow";
import styles from "./BookingFlow.module.css";

export interface BookingFlowProps {
  /** "sheet" inside the booking dialog, "page" on /book. */
  variant: "sheet" | "page";
  /** Where to start. Read each time `run` changes. */
  intent?: BookingIntent;
  /** Goes up by one each time the flow is opened. Nothing happens while it is 0. */
  run?: number;
  /** Take the starting point from the address bar instead: ?need, ?medium, ?package, ?ask, ?sent and ?paid. */
  fromUrl?: boolean;
  /** Given by the sheet. Adds the close button and the "Back to the site" button once a request is sent. */
  onClose?: () => void;
  /** An id for the current heading, so a dialog can name itself with aria-labelledby. */
  headingId?: string;
}

function cx(...parts: (string | false | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

interface OptProps {
  name: string;
  desc: string;
  price?: string;
  small?: string;
  note?: string;
  on: boolean;
  onPick: () => void;
}

/** One answer. A single tap picks it and moves on. */
function Opt({ name, desc, price, small, note, on, onPick }: OptProps) {
  return (
    <li>
      <button type="button" className={cx(styles.opt, on && styles.on)} aria-current={on ? "true" : undefined} onClick={onPick}>
        <span className={styles.optName}>
          {name}
          {note ? <i>{note}</i> : null}
        </span>
        <span className={styles.optDesc}>{desc}</span>
        <span className={styles.optPrice}>
          {price}
          {small ? <small>{small}</small> : null}
        </span>
        <span className={styles.optArr} aria-hidden="true">
          →
        </span>
      </button>
    </li>
  );
}

/** The Nova mark, shown once a request is with us. */
function Mark() {
  return (
    <svg className={styles.mark} viewBox="25.5 30 61.3 61" aria-hidden="true">
      <circle cx="56.16" cy="60.48" r="29.5" fill="none" stroke="currentColor" strokeWidth="1" />
      <path
        fill="currentColor"
        d="M56.16 39.48C53.36 57.68 53.36 57.68 35.16 60.48C53.36 63.28 53.36 63.28 56.16 81.48C58.96 63.28 58.96 63.28 77.16 60.48C58.96 57.68 58.96 57.68 56.16 39.48Z"
      />
    </svg>
  );
}

/** Emails the booking to the studio once its deposit is paid. Kept for the next visit if it cannot be sent. */
async function sendPaid(checkout: string): Promise<void> {
  const details = loadPending();
  if (!details) return;
  const res = await submitForm({ subject: formSubject("booking, deposit paid", details.Name ?? "", details.Package ?? ""), ...details, "Stripe checkout": checkout });
  if (res.ok) clearPending();
}

/**
 * Booking in one step: with a package chosen it is a single short form that ends at Stripe.
 * Without one, every package is a tap away on the screen before it. Questions and custom quotes
 * go to a separate enquiry form. The same component runs inside the booking sheet and on the /book page.
 */
export function BookingFlow({ variant, intent, run = 0, fromUrl = false, onClose, headingId }: BookingFlowProps) {
  const [state, dispatch] = useReducer(reduce, initialFlow);
  const [ready, setReady] = useState(!fromUrl);
  const ownId = useId();
  const qId = headingId ?? `${ownId}q`;
  const root = useRef<HTMLDivElement | null>(null);
  const heading = useRef<HTMLHeadingElement | null>(null);
  const donePanel = useRef<HTMLDivElement | null>(null);

  const reported = useRef(false);

  // Start wherever the link, or the visitor's last visit, says.
  useLayoutEffect(() => {
    if (fromUrl) {
      const linked = intentFromSearch(window.location.search);
      dispatch({ type: "open", intent: linked.intent, sent: linked.sent, paid: linked.paid !== "", stored: loadPackage(), focus: false });
      if (linked.paid && !reported.current) {
        reported.current = true;
        track("booking_paid", { label: "book" });
        void sendPaid(linked.paid);
        // A reload or a shared address must not count as another booking.
        window.history.replaceState(null, "", "/book/?paid=1");
      }
      setReady(true);
    } else if (run > 0) {
      dispatch({ type: "open", intent: intent ?? {}, stored: loadPackage(), focus: true });
    }
    // `intent` is read when `run` changes, which is the moment the flow is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, fromUrl]);

  // On /book the header's Book button has nothing to open. It hands its request to this copy instead.
  useEffect(() => {
    if (variant !== "page") return;
    const take = (e: Event) => {
      const asked = e instanceof CustomEvent ? (e.detail as BookingIntent | null) : null;
      dispatch({ type: "open", intent: asked ?? {}, stored: loadPackage(), focus: true });
    };
    window.addEventListener(BOOK_EVENT, take);
    return () => window.removeEventListener(BOOK_EVENT, take);
  }, [variant]);

  // Remember the package, so closing the sheet or leaving the page loses nothing.
  useEffect(() => {
    if (state.nav > 0) savePackage(state.done ? null : state.pkg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.nav]);

  // Each move starts at the top with the question in focus, so a screen reader reads it.
  useEffect(() => {
    if (state.nav === 0 || !state.focus) return;
    const box = root.current;
    if (!box) return;
    if (variant === "sheet") box.scrollTop = 0;
    else {
      const top = box.getBoundingClientRect().top;
      if (top < 72 || top > window.innerHeight * 0.5) box.scrollIntoView({ block: "start" });
    }
    (state.done ? donePanel.current : heading.current)?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.nav]);

  const { cur, fields, done } = state;
  const need = needOf(state.need);
  const groups = [...(need?.groups ?? [])].sort((a, b) => Number(b.medium === state.medium) - Number(a.medium === state.medium));
  const hit = tierOf(state.pkg);
  const deposit = hit ? depositFor(hit.tier) : null;
  const canBack = state.back && !done;
  const label = done ? (done.kind === "paid" ? "Paid" : "Sent") : cur === "ask" ? "Enquiry" : cur === "book" ? "Book" : "Packages";

  const q = { id: qId, ref: heading, tabIndex: -1, className: styles.q } as const;

  let body;
  if (done) {
    body = (
      <div className={styles.done} ref={donePanel} tabIndex={-1}>
        <Mark />
        <h2 id={qId}>{done.kind === "paid" ? "Your date is requested." : "Got it."}</h2>
        <p>{done.message}</p>
        {done.kind === "paid" ? (
          <ol>
            <li>Within a day we confirm your date and send a simple agreement.</li>
            <li>If we can’t make that date, you choose another or get your full deposit back.</li>
          </ol>
        ) : null}
        <div className={styles.doneRow}>
          {onClose ? (
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Back to the site
            </button>
          ) : (
            <Link className="btn btn-primary" href="/#work">
              See our work
            </Link>
          )}
          <a
            className={styles.soc}
            href={site.instagram}
            target="_blank"
            rel="noopener"
            aria-label="Follow Filmed by Nova on Instagram"
            onClick={() => track("instagram", { label: `${done.kind} done` })}
          >
            <InstagramIcon />
          </a>
        </div>
      </div>
    );
  } else if (cur === "book" && hit && deposit !== null) {
    body = (
      <>
        <h2 {...q}>
          Book <em>your shoot.</em>
        </h2>
        <div className={styles.pick}>
          <b>
            {hit.need.label} · {hit.tier.name}
          </b>
          <span>{priceLabel(hit.tier)}</span>
          <p>{hit.tier.bullets.join(" · ")}</p>
          <button type="button" className="tlink quiet" onClick={() => dispatch({ type: "back" })}>
            Change
          </button>
        </div>
        <BookForm
          formId={variant === "sheet" ? "sheetForm" : "book"}
          hit={hit}
          deposit={deposit}
          fields={fields}
          onField={(name, value) => dispatch({ type: "field", name, value })}
          onSent={(message) => dispatch({ type: "sent", kind: "book", message })}
        />
      </>
    );
  } else if (cur === "ask") {
    body = (
      <>
        <h2 {...q}>
          Ask us <em>anything.</em>
        </h2>
        <AskForm
          formId="askForm"
          about={state.about}
          fields={fields}
          onField={(name, value) => dispatch({ type: "field", name, value })}
          onSent={(message) => dispatch({ type: "sent", kind: "ask", message })}
        />
      </>
    );
  } else {
    body = (
      <>
        <h2 {...q}>
          Pick a <em>package.</em>
        </h2>
        <div className={styles.needs} role="group" aria-label="What are you planning?">
          {catalog.map((n) => (
            <button key={n.id} type="button" aria-pressed={n.id === state.need} onClick={() => dispatch({ type: "need", value: n.id })}>
              {n.label}
            </button>
          ))}
        </div>
        {groups.map((g) => (
          <Fragment key={g.medium}>
            <h3 className={styles.kind}>{g.kind}</h3>
            <ul className={styles.opts}>
              {g.tiers.map((t) => (
                <Opt
                  key={t.value}
                  name={t.name}
                  desc={t.bullets.join(" · ")}
                  price={t.price}
                  small={t.small}
                  note={t.pop ? "Most popular" : t.save ? `Save ${t.save}` : ""}
                  on={false}
                  onPick={() => dispatch({ type: "package", value: t.value })}
                />
              ))}
            </ul>
          </Fragment>
        ))}
        <button
          type="button"
          className={cx("tlink quiet", styles.alt)}
          onClick={() => {
            track("sheet_ask", { label: "Not sure, or need something else? Ask us" });
            dispatch({ type: "ask", about: need?.plan ?? "" });
          }}
        >
          Not sure, or need something else? Ask us
        </button>
      </>
    );
  }

  return (
    <div ref={root} className={cx(styles.flow, variant === "sheet" ? styles.sheet : styles.page)} data-booking-flow={variant} data-ready={ready}>
      <div className={styles.top} data-flow-top>
        {variant === "sheet" ? <i className={styles.grab} aria-hidden="true" /> : null}
        <button type="button" className={cx(styles.ic, styles.back)} aria-label="Back to the packages" hidden={!canBack} onClick={() => dispatch({ type: "back" })}>
          <ChevronIcon />
        </button>
        <span className={styles.count} aria-live="polite">
          {label}
        </span>
        {onClose ? (
          <button type="button" className={cx(styles.ic, styles.close)} aria-label="Close booking" onClick={onClose}>
            <CloseIcon />
          </button>
        ) : null}
      </div>
      <div className={styles.body}>
        <div key={done ? "done" : cur} className={cx(styles.step, state.dir > 0 && styles.fwd, state.dir < 0 && styles.rev)}>
          {body}
        </div>
      </div>
    </div>
  );
}
