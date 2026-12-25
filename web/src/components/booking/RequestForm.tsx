"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode, type RefObject } from "react";
import { ChevronIcon } from "@/components/ui/icons";
import { track } from "@/lib/track";
import { formSubject, submitForm, submitFormClassic } from "@/lib/web3forms";
import { money, payLink, slug } from "@/components/deposit/quote";
import { amount, priceLabel, savePending, type FieldName, type Fields, type TierHit } from "./flow";
import styles from "./BookingFlow.module.css";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MSG = {
  name: "We’ll need your name.",
  email: "That email doesn’t look right.",
  date: "Pick a date from today on.",
  location: "Where are we shooting?",
  question: "A line or two is plenty.",
  service: "Pick one so we know where to start.",
  about: "A line or two is plenty.",
} as const;
type Checked = keyof typeof MSG;

const SERVICES = ["Video", "Photo", "Video + Photo", "Monthly content", "Not sure yet"] as const;

const SLOW_NOTE = "Almost there. Keep this page open.";
const OFFLINE_NOTE = "You’re offline, so this hasn’t been sent. Try again when you’re back online.";

function cx(...parts: (string | false | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

/** Today in the visitor's own time zone, as a date field wants it. */
function today(): string {
  const t = new Date();
  return new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

/* ---------- Sending ---------- */

function useSend(formId: string, onSent: (message: string) => void) {
  const [phase, setPhase] = useState<"idle" | "sending" | "slow">("idle");
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null);
  const slow = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(slow.current), []);

  const send = async (data: Record<string, string>) => {
    setNote(null);
    setPhase("sending");
    slow.current = window.setTimeout(() => {
      setPhase("slow");
      setNote({ text: SLOW_NOTE, bad: false });
    }, 6000);
    const res = await submitForm(data);
    window.clearTimeout(slow.current);
    if (res.ok) {
      track("lead_sent", { label: formId, service: data.Service ?? "", package: data.Package ?? "" });
      setPhase("idle");
      setNote(null);
      const first = (data.Name ?? "").trim().split(" ")[0] ?? "";
      onSent(`Thanks, ${first}. It’s with us now. We’ll write back to ${data.email ?? ""} within a day.`);
      return;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setPhase("idle");
      setNote({ text: OFFLINE_NOTE, bad: true });
      return;
    }
    // Plan B: an ordinary form post, which always answers.
    submitFormClassic(data);
  };

  return { phase, note, send };
}

/** Field checks shared by both forms: which are wrong, and moving the visitor to the first of them. */
function useChecks(formId: string) {
  const [bad, setBad] = useState<readonly Checked[]>([]);
  const [said, setSaid] = useState<{ text: string; n: number }>({ text: "", n: 0 });
  const started = useRef(false);

  const touched = (name?: Checked) => {
    if (name && bad.includes(name)) setBad(bad.filter((b) => b !== name));
    if (!started.current) {
      started.current = true;
      track("form_start", { label: formId });
    }
  };
  const fail = (wrong: readonly Checked[], first: HTMLElement | null) => {
    setBad(wrong);
    const lead = wrong[0];
    if (!lead) return false;
    setSaid((s) => ({ text: MSG[lead], n: s.n + 1 }));
    first?.focus({ preventScroll: true });
    first?.scrollIntoView({ block: "center" });
    return true;
  };

  return { bad, said, touched, fail };
}

/* ---------- Small pieces ---------- */

interface FieldProps {
  label: string;
  /** Shown after the label in a quieter weight, such as "(optional)". */
  aside?: string;
  required?: boolean;
  error?: string;
  bad?: boolean;
  errorId?: string;
  children: ReactNode;
}

function Field({ label, aside, required, error, bad, errorId, children }: FieldProps) {
  return (
    <label className={cx("field", bad && "err")}>
      <span>
        {label}
        {required ? <i aria-hidden="true"> *</i> : null}
        {aside ? <small>{aside}</small> : null}
      </span>
      {children}
      {error ? <em id={errorId}>{error}</em> : null}
    </label>
  );
}

function Honeypot({ box }: { box: RefObject<HTMLInputElement | null> }) {
  return (
    <div className={styles.hp} aria-hidden="true">
      <label>
        Leave this empty <input ref={box} type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

function Notes({ said, note }: { said: { text: string; n: number }; note: { text: string; bad: boolean } | null }) {
  return (
    <>
      <p className="sr" role="alert" key={said.n}>
        {said.text}
      </p>
      <p className={cx(styles.formNote, note?.bad && styles.formBad)} role={note?.bad ? "alert" : "status"} hidden={!note}>
        {note?.text}
      </p>
    </>
  );
}

function sendLabel(phase: "idle" | "sending" | "slow", idle: string): string {
  return phase === "idle" ? idle : phase === "slow" ? "Still sending…" : "Sending…";
}

/* ---------- The booking ---------- */

interface BookFormProps {
  /** The old form's id, kept as the analytics label. */
  formId: string;
  hit: TierHit;
  deposit: number;
  fields: Fields;
  onField: (name: FieldName, value: string) => void;
  onSent: (message: string) => void;
}

/**
 * Date, place and who it is for, then straight to Stripe for the deposit. Nothing is emailed until the deposit
 * is paid: the details wait in this browser and BookingFlow sends them when Stripe brings the client back.
 */
export function BookForm({ formId, hit, deposit, fields, onField, onSent }: BookFormProps) {
  const id = useId();
  const [min] = useState(today);
  const [leaving, setLeaving] = useState(false);
  const name = useRef<HTMLInputElement | null>(null);
  const email = useRef<HTMLInputElement | null>(null);
  const date = useRef<HTMLInputElement | null>(null);
  const place = useRef<HTMLInputElement | null>(null);
  const bot = useRef<HTMLInputElement | null>(null);
  const { bad, said, touched, fail } = useChecks(formId);
  const { phase, note, send } = useSend(formId, (message) => onSent(`${message} Our reply will include a secure link to pay your ${money(deposit)} deposit.`));

  const { tier, group } = hit;
  const monthly = group.medium === "monthly";
  const canPay = payLink({ pkg: tier.value, deposit, ref: "x", email: "" }) !== "";
  const busy = leaving || phase !== "idle";

  // The back button can bring this page back exactly as it was left. Let the client try again.
  useEffect(() => {
    const back = (e: PageTransitionEvent) => {
      if (e.persisted) setLeaving(false);
    };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const who = fields.name.trim();
    const mail = fields.email.trim();
    const where = fields.location.trim();
    const checks: [Checked, boolean, HTMLElement | null][] = [
      ["date", fields.date >= min, date.current],
      ["location", where !== "", place.current],
      ["name", who !== "", name.current],
      ["email", EMAIL.test(mail), email.current],
    ];
    const wrong = checks.filter(([, ok]) => !ok);
    if (fail(wrong.map(([k]) => k), wrong[0]?.[2] ?? null)) return;
    if (bot.current?.checked) return; // a bot ticked the hidden box

    const details: Record<string, string> = {
      Package: `${tier.value} (${priceLabel(tier)})`,
      Deposit: money(deposit),
      Date: fields.date,
      Location: where,
      Name: who,
      email: mail,
      Notes: fields.notes.trim(),
    };
    // The date and place also travel on the payment, so Stripe alone is enough to know what was booked.
    const ref = slug(`${fields.date} ${tier.value} ${where}`);
    const link = payLink({ pkg: tier.value, deposit, ref, email: mail });
    if (!link) {
      void send({ subject: formSubject("booking, deposit not paid yet", who, tier.name), ...details });
      return;
    }
    savePending({ ...details, "Payment reference": ref });
    track("begin_checkout", { label: formId, package: tier.value, value: deposit, currency: "CAD" });
    setLeaving(true);
    window.location.assign(link);
  };

  const isBad = (k: Checked) => bad.includes(k);
  const input = (k: "date" | "location" | "name" | "email", ref: RefObject<HTMLInputElement | null>) => ({
    ref,
    required: true,
    value: fields[k],
    "aria-invalid": isBad(k),
    "aria-describedby": isBad(k) ? `${id}${k}` : undefined,
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      onField(k, e.target.value);
      touched(k);
    },
  });

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Honeypot box={bot} />
      <div className={styles.row}>
        <Field label={monthly ? "Start date" : "Shoot date"} required error={MSG.date} bad={isBad("date")} errorId={`${id}date`}>
          <input type="date" name="Date" min={min} {...input("date", date)} />
        </Field>
        <Field label="Location" required error={MSG.location} bad={isBad("location")} errorId={`${id}location`}>
          <input name="Location" placeholder="City or address" autoComplete="off" {...input("location", place)} />
        </Field>
      </div>
      <div className={styles.row}>
        <Field label="Name" required error={MSG.name} bad={isBad("name")} errorId={`${id}name`}>
          <input name="Name" autoComplete="name" {...input("name", name)} />
        </Field>
        <Field label="Email" required error={MSG.email} bad={isBad("email")} errorId={`${id}email`}>
          <input type="email" name="email" autoComplete="email" inputMode="email" {...input("email", email)} />
        </Field>
      </div>
      <details className={styles.addons}>
        <summary>
          <span>
            Add a note <small>(optional)</small>
          </span>
          <ChevronIcon />
        </summary>
        <div className={styles.moreBody}>
          <textarea
            className={styles.notes}
            name="Notes"
            aria-label="Note"
            placeholder="Start time, add-ons, must-have shots."
            value={fields.notes}
            onChange={(e) => {
              onField("notes", e.target.value);
              touched();
            }}
          />
        </div>
      </details>

      <dl className={styles.sum}>
        <div className={styles.due}>
          <dt>{canPay ? "Deposit today" : "Deposit"}</dt>
          <dd>{money(deposit)}</dd>
        </div>
        <div>
          <dt>{monthly ? "Rest of the first month" : "Balance on delivery"}</dt>
          <dd>{money(amount(tier.price) - deposit)}</dd>
        </div>
      </dl>

      <div className={styles.actions}>
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {leaving ? "Opening secure payment…" : sendLabel(phase, canPay ? `Pay ${money(deposit)} and book` : "Book this package")}
        </button>
        <span className={styles.fine}>
          {canPay ? "Your deposit goes toward the full price. If we can’t make your date, you get all of it back." : "We’ll email you a secure link to pay the deposit, which goes toward the full price."}
        </span>
      </div>
      <Notes said={said} note={note} />
    </form>
  );
}

/* ---------- Enquiries: questions and custom quotes ---------- */

interface AskFormProps {
  formId: string;
  /** What they were looking at when they asked, such as "A wedding". */
  about: string;
  fields: Fields;
  onField: (name: FieldName, value: string) => void;
  onSent: (message: string) => void;
}

export function AskForm({ formId, about, fields, onField, onSent }: AskFormProps) {
  const id = useId();
  const name = useRef<HTMLInputElement | null>(null);
  const email = useRef<HTMLInputElement | null>(null);
  const question = useRef<HTMLTextAreaElement | null>(null);
  const bot = useRef<HTMLInputElement | null>(null);
  const { bad, said, touched, fail } = useChecks(formId);
  const { phase, note, send } = useSend(formId, onSent);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (phase !== "idle") return;
    const who = fields.name.trim();
    const mail = fields.email.trim();
    const asked = fields.question.trim();
    const wrong: Checked[] = [];
    if (!who) wrong.push("name");
    if (!EMAIL.test(mail)) wrong.push("email");
    if (!asked) wrong.push("question");
    const first = wrong[0] === "name" ? name.current : wrong[0] === "email" ? email.current : question.current;
    if (fail(wrong, first)) return;
    if (bot.current?.checked) return;
    void send({ subject: formSubject("enquiry", who, about), About: about, Name: who, email: mail, "Project details": asked });
  };

  const isBad = (k: Checked) => bad.includes(k);

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Honeypot box={bot} />
      <div className={styles.row}>
        <Field label="Name" required error={MSG.name} bad={isBad("name")} errorId={`${id}name`}>
          <input
            ref={name}
            name="Name"
            autoComplete="name"
            required
            value={fields.name}
            aria-invalid={isBad("name")}
            aria-describedby={isBad("name") ? `${id}name` : undefined}
            onChange={(e) => {
              onField("name", e.target.value);
              touched("name");
            }}
          />
        </Field>
        <Field label="Email" required error={MSG.email} bad={isBad("email")} errorId={`${id}email`}>
          <input
            ref={email}
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            required
            value={fields.email}
            aria-invalid={isBad("email")}
            aria-describedby={isBad("email") ? `${id}email` : undefined}
            onChange={(e) => {
              onField("email", e.target.value);
              touched("email");
            }}
          />
        </Field>
      </div>
      <Field label="What’s on your mind?" required error={MSG.question} bad={isBad("question")} errorId={`${id}q`}>
        <textarea
          ref={question}
          name="Project details"
          placeholder="A question, or what you’re planning and when."
          required
          value={fields.question}
          aria-invalid={isBad("question")}
          aria-describedby={isBad("question") ? `${id}q` : undefined}
          onChange={(e) => {
            onField("question", e.target.value);
            touched("question");
          }}
        />
      </Field>
      <div className={styles.actions}>
        <button className="btn btn-primary" type="submit" disabled={phase !== "idle"}>
          {sendLabel(phase, "Send enquiry")}
        </button>
        <span className={styles.fine}>We reply within a day.</span>
      </div>
      <Notes said={said} note={note} />
    </form>
  );
}

/* ---------- The quick enquiry on the homepage ---------- */

interface EnquiryFormProps {
  onSent: (message: string) => void;
  /** Shown beside the send button, such as a link to the booking flow. */
  aside?: ReactNode;
}

export function EnquiryForm({ onSent, aside }: EnquiryFormProps) {
  const id = useId();
  const formId = "quick";
  const [f, setF] = useState({ name: "", email: "", service: "", about: "" });
  const name = useRef<HTMLInputElement | null>(null);
  const email = useRef<HTMLInputElement | null>(null);
  const service = useRef<HTMLInputElement | null>(null);
  const about = useRef<HTMLTextAreaElement | null>(null);
  const bot = useRef<HTMLInputElement | null>(null);
  const { bad, said, touched, fail } = useChecks(formId);
  const { phase, note, send } = useSend(formId, onSent);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (phase !== "idle") return;
    const who = f.name.trim();
    const mail = f.email.trim();
    const told = f.about.trim();
    const wrong: Checked[] = [];
    if (!who) wrong.push("name");
    if (!EMAIL.test(mail)) wrong.push("email");
    if (!f.service) wrong.push("service");
    if (!told) wrong.push("about");
    const first = wrong[0] === "name" ? name.current : wrong[0] === "email" ? email.current : wrong[0] === "service" ? service.current : about.current;
    if (fail(wrong, first)) return;
    if (bot.current?.checked) return;
    void send({ subject: formSubject("enquiry", who, f.service), Service: f.service, Name: who, email: mail, "Project details": told });
  };

  const isBad = (k: Checked) => bad.includes(k);

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Honeypot box={bot} />
      <div className={styles.row}>
        <Field label="Name" required error={MSG.name} bad={isBad("name")} errorId={`${id}name`}>
          <input
            ref={name}
            name="Name"
            autoComplete="name"
            required
            value={f.name}
            aria-invalid={isBad("name")}
            aria-describedby={isBad("name") ? `${id}name` : undefined}
            onChange={(e) => {
              setF({ ...f, name: e.target.value });
              touched("name");
            }}
          />
        </Field>
        <Field label="Email" required error={MSG.email} bad={isBad("email")} errorId={`${id}email`}>
          <input
            ref={email}
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            required
            value={f.email}
            aria-invalid={isBad("email")}
            aria-describedby={isBad("email") ? `${id}email` : undefined}
            onChange={(e) => {
              setF({ ...f, email: e.target.value });
              touched("email");
            }}
          />
        </Field>
      </div>
      <fieldset className={cx(styles.pickOne, isBad("service") && styles.pickErr)} aria-describedby={isBad("service") ? `${id}service` : undefined}>
        <legend>
          What do you need?<i aria-hidden="true"> *</i>
        </legend>
        <div className={styles.chips}>
          {SERVICES.map((s, i) => (
            <label key={s}>
              <input
                ref={i === 0 ? service : undefined}
                type="radio"
                name="Service"
                value={s}
                required
                checked={f.service === s}
                onChange={() => {
                  setF({ ...f, service: s });
                  touched("service");
                }}
              />
              <span>{s}</span>
            </label>
          ))}
        </div>
        <em id={`${id}service`}>{MSG.service}</em>
      </fieldset>
      <Field label="Tell us about it" required error={MSG.about} bad={isBad("about")} errorId={`${id}about`}>
        <textarea
          ref={about}
          name="Project details"
          placeholder="What are you planning, and when?"
          required
          value={f.about}
          aria-invalid={isBad("about")}
          aria-describedby={isBad("about") ? `${id}about` : undefined}
          onChange={(e) => {
            setF({ ...f, about: e.target.value });
            touched("about");
          }}
        />
      </Field>
      <div className={styles.actions}>
        <button className="btn btn-primary" type="submit" disabled={phase !== "idle"}>
          {sendLabel(phase, "Send message")}
        </button>
        {aside}
      </div>
      <Notes said={said} note={note} />
    </form>
  );
}
