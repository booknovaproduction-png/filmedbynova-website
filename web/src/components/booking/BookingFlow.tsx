"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useReducer, useRef, useState } from "react";
import { ChevronIcon, CloseIcon, InstagramIcon } from "@/components/ui/icons";
import { catalog } from "@/data/pricing";
import { site } from "@/data/site";
import { track } from "@/lib/track";
import type { BookingIntent } from "./BookingProvider";
import { AskForm, BookForm } from "./RequestForm";
import {
  BOOK_EVENT,
  CUSTOM,
  MED,
  NEED_DESC,
  addOnsFor,
  amount,
  clearFlow,
  crumbsFor,
  fromLabel,
  groupOf,
  initialFlow,
  intentFromSearch,
  isCustom,
  loadFlow,
  needOf,
  progress,
  reduce,
  requestSummary,
  saveFlow,
  tierOf,
  type Step,
} from "./flow";
import styles from "./BookingFlow.module.css";

export interface BookingFlowProps {
  /** "sheet" inside the booking dialog, "page" on /book. */
  variant: "sheet" | "page";
  /** Where to start. Read each time `run` changes. */
  intent?: BookingIntent;
  /** Goes up by one each time the flow is opened. Nothing happens while it is 0. */
  run?: number;
  /** Take the starting point from the address bar instead: ?need, ?medium, ?package, ?ask, and the old ?service and ?sent. */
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

/**
 * The booking steps: one question per screen, each answered with a single tap, ending in a short form.
 * The same component runs inside the booking sheet and on the /book page.
 */
export function BookingFlow({ variant, intent, run = 0, fromUrl = false, onClose, headingId }: BookingFlowProps) {
  const [state, dispatch] = useReducer(reduce, initialFlow);
  const [ready, setReady] = useState(!fromUrl);
  const ownId = useId();
  const qId = headingId ?? `${ownId}q`;
  const root = useRef<HTMLDivElement | null>(null);
  const heading = useRef<HTMLHeadingElement | null>(null);
  const donePanel = useRef<HTMLDivElement | null>(null);

  // Start wherever the link, or the visitor's last visit, says.
  useLayoutEffect(() => {
    if (fromUrl) {
      const linked = intentFromSearch(window.location.search);
      dispatch({ type: "open", intent: linked.intent, sent: linked.sent, stored: loadFlow(), focus: false });
      setReady(true);
    } else if (run > 0) {
      dispatch({ type: "open", intent: intent ?? {}, stored: loadFlow(), focus: true });
    }
    // `intent` is read when `run` changes, which is the moment the flow is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, fromUrl]);

  // On /book the header's Book button has nothing to open. It hands its request to this copy instead.
  useEffect(() => {
    if (variant !== "page") return;
    const take = (e: Event) => {
      const asked = e instanceof CustomEvent ? (e.detail as BookingIntent | null) : null;
      dispatch({ type: "open", intent: asked ?? {}, stored: loadFlow(), focus: true });
    };
    window.addEventListener(BOOK_EVENT, take);
    return () => window.removeEventListener(BOOK_EVENT, take);
  }, [variant]);

  // Remember the place, so closing the sheet or leaving the page loses nothing.
  useEffect(() => {
    if (state.nav === 0) return;
    if (state.done) clearFlow();
    else saveFlow(state);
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

  const { choice, fields } = state;
  const need = needOf(choice.need);
  const group = groupOf(need, choice.medium);
  // A step that has lost what it depends on falls back to the first question.
  const step: Step = (state.cur === "medium" && !need) || (state.cur === "package" && !group) ? "need" : state.cur;
  const { label, fraction } = progress(state);
  const crumbs = crumbsFor(state);
  const canBack = state.trail.length > 0 && !state.done;
  const formId = variant === "sheet" ? "sheetForm" : "book";

  const hit = tierOf(choice.pkg);
  const extras = addOnsFor(hit);
  const chosen = state.extras.kind === extras.kind ? state.extras.values : [];

  const q = { id: qId, ref: heading, tabIndex: -1, className: styles.q } as const;

  let body;
  if (state.done) {
    const asked = state.done.kind === "ask";
    body = (
      <div className={styles.done} ref={donePanel} tabIndex={-1}>
        <Mark />
        <h2 id={qId}>Got it.</h2>
        <p>{state.done.message}</p>
        {asked ? null : (
          <ol>
            <li>We check the date and write back with a quote.</li>
            <li>A simple agreement and a 50% deposit hold your date.</li>
          </ol>
        )}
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
            onClick={() => track("instagram", { label: asked ? "question done" : "booking done" })}
          >
            <InstagramIcon />
          </a>
        </div>
      </div>
    );
  } else if (step === "need") {
    body = (
      <>
        <h2 {...q}>
          What are you <em>planning?</em>
        </h2>
        <ul className={styles.opts}>
          {catalog.map((n) => (
            <Opt
              key={n.id}
              name={n.plan}
              desc={NEED_DESC[n.id]}
              price={fromLabel(n.groups.flatMap((g) => g.tiers))}
              on={choice.need === n.id}
              onPick={() => dispatch({ type: "need", value: n.id })}
            />
          ))}
          <Opt name="Something else" desc="Tell us and we’ll quote it" on={choice.need === "other"} onPick={() => dispatch({ type: "need", value: "other" })} />
        </ul>
        <button
          type="button"
          className={cx("tlink quiet", styles.alt)}
          onClick={() => {
            track("sheet_ask", { label: "Just have a question? Ask us" });
            dispatch({ type: "go", step: "ask" });
          }}
        >
          Just have a question? Ask us
        </button>
      </>
    );
  } else if (step === "medium") {
    body = (
      <>
        <h2 {...q}>
          What do you <em>need?</em>
        </h2>
        <ul className={styles.opts}>
          {(need?.groups ?? []).map((g) => (
            <Opt
              key={g.medium}
              name={MED[g.medium].label}
              desc={g.desc}
              price={fromLabel(g.tiers)}
              small={g.tiers[0]?.small}
              on={choice.medium === g.medium}
              onPick={() => dispatch({ type: "medium", value: g.medium })}
            />
          ))}
        </ul>
      </>
    );
  } else if (step === "package") {
    body = (
      <>
        <h2 {...q}>
          Pick a <em>package.</em>
        </h2>
        <ul className={styles.opts}>
          {(group?.tiers ?? []).map((t) => (
            <Opt
              key={t.value}
              name={t.name}
              desc={t.bullets.join(" · ")}
              price={t.price}
              small={t.small}
              note={t.pop ? "Most popular" : t.save ? `Save ${t.save}` : ""}
              on={choice.pkg === t.value}
              onPick={() => dispatch({ type: "package", value: t.value })}
            />
          ))}
          <Opt name="Not sure yet" desc="We’ll help you choose" on={choice.pkg === CUSTOM} onPick={() => dispatch({ type: "package", value: CUSTOM })} />
        </ul>
      </>
    );
  } else if (step === "details") {
    body = (
      <>
        <h2 {...q}>
          Where should we <em>reply?</em>
        </h2>
        <BookForm
          formId={formId}
          fields={fields}
          onField={(name, value) => dispatch({ type: "field", name, value })}
          summary={requestSummary(choice)}
          notesRequired={isCustom(choice)}
          addOns={extras.items}
          chosen={chosen}
          onExtra={(value) => dispatch({ type: "extra", kind: extras.kind, value })}
          base={hit && !hit.tier.small ? amount(hit.tier.price) : null}
          onSent={(message) => dispatch({ type: "sent", kind: "book", message })}
        />
      </>
    );
  } else {
    body = (
      <>
        <h2 {...q}>
          Ask us <em>anything.</em>
        </h2>
        <AskForm
          formId="askForm"
          fields={fields}
          onField={(name, value) => dispatch({ type: "field", name, value })}
          onSent={(message) => dispatch({ type: "sent", kind: "ask", message })}
        />
      </>
    );
  }

  return (
    <div ref={root} className={cx(styles.flow, variant === "sheet" ? styles.sheet : styles.page)} data-booking-flow={variant} data-ready={ready}>
      <div className={styles.top} data-flow-top>
        {variant === "sheet" ? <i className={styles.grab} aria-hidden="true" /> : null}
        <button type="button" className={cx(styles.ic, styles.back)} aria-label="Back one step" hidden={!canBack} onClick={() => dispatch({ type: "back" })}>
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
        <i className={styles.prog} aria-hidden="true">
          <b style={{ transform: `scaleX(${fraction.toFixed(3)})` }} />
        </i>
      </div>
      <div className={styles.body}>
        {crumbs.length ? (
          <div className={styles.crumbs} role="group" aria-label="Your choices so far">
            {crumbs.map((c) => (
              <button key={c.to} type="button" onClick={() => dispatch({ type: "jump", step: c.to })}>
                {c.text}
                {c.price ? <b>{c.price}</b> : null}
              </button>
            ))}
          </div>
        ) : null}
        <div key={state.done ? "done" : step} className={cx(styles.step, state.dir > 0 && styles.fwd, state.dir < 0 && styles.rev)}>
          {body}
        </div>
      </div>
    </div>
  );
}
