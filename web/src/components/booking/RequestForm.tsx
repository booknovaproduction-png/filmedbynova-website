"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { ChevronIcon } from "@/components/ui/icons";
import { track } from "@/lib/track";
import { formSubject, submitForm, submitFormClassic } from "@/lib/web3forms";
import { money, type AddOn, type FieldName, type Fields } from "./flow";
import styles from "./BookingFlow.module.css";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MSG = {
  name: "We’ll need your name.",
  email: "That email doesn’t look right.",
  notes: "A line or two helps us quote it right.",
  question: "What would you like to know?",
} as const;
type Checked = keyof typeof MSG;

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

/* ---------- The booking request ---------- */

interface BookFormProps {
  /** The old form's id, kept as the analytics label. */
  formId: string;
  fields: Fields;
  onField: (name: FieldName, value: string) => void;
  summary: { Planning: string; Service: string; Package: string };
  /** A custom quote needs a line of detail. A chosen package does not. */
  notesRequired: boolean;
  addOns: readonly AddOn[];
  chosen: readonly string[];
  onExtra: (value: string) => void;
  /** The package price, when an estimate with add-ons makes sense. */
  base: number | null;
  onSent: (message: string) => void;
}

export function BookForm({ formId, fields, onField, summary, notesRequired, addOns, chosen, onExtra, base, onSent }: BookFormProps) {
  const id = useId();
  const [min] = useState(today);
  const name = useRef<HTMLInputElement | null>(null);
  const email = useRef<HTMLInputElement | null>(null);
  const notes = useRef<HTMLTextAreaElement | null>(null);
  const bot = useRef<HTMLInputElement | null>(null);
  const { bad, said, touched, fail } = useChecks(formId);
  const { phase, note, send } = useSend(formId, onSent);

  const picked = addOns.filter((a) => chosen.includes(a.value));
  const extra = picked.reduce((sum, a) => sum + a.amount, 0);
  const estimate = base && extra > 0 ? money(base + extra) : "";

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (phase !== "idle") return;
    const who = fields.name.trim();
    const mail = fields.email.trim();
    const wrong: Checked[] = [];
    if (!who) wrong.push("name");
    if (!EMAIL.test(mail)) wrong.push("email");
    if (notesRequired && !fields.notes.trim()) wrong.push("notes");
    const first = wrong[0] === "name" ? name.current : wrong[0] === "email" ? email.current : notes.current;
    if (fail(wrong, first)) return;
    if (bot.current?.checked) return; // a bot ticked the hidden box
    void send({
      subject: formSubject("booking request", who, summary.Service),
      ...summary,
      "Add-ons": picked.map((a) => a.value).join(", "),
      "Estimated total": estimate ? `${estimate} (package + add-ons, to be confirmed)` : "",
      Name: who,
      email: mail,
      Date: fields.date,
      Location: fields.location.trim(),
      "Project details": fields.notes.trim(),
    });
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
      <div className={styles.row}>
        <Field label="Date" aside="(if you have one)">
          <input
            type="date"
            name="Date"
            min={min}
            value={fields.date}
            onChange={(e) => {
              onField("date", e.target.value);
              touched();
            }}
          />
        </Field>
        <Field label="Location" aside="(optional)">
          <input
            name="Location"
            placeholder="e.g. Mississauga"
            autoComplete="address-level2"
            value={fields.location}
            onChange={(e) => {
              onField("location", e.target.value);
              touched();
            }}
          />
        </Field>
      </div>
      <Field label="Anything we should know?" required={notesRequired} aside={notesRequired ? undefined : "(optional)"} error={MSG.notes} bad={isBad("notes")} errorId={`${id}notes`}>
        <textarea
          ref={notes}
          name="Project details"
          placeholder="Style, references, must-have shots."
          required={notesRequired}
          value={fields.notes}
          aria-invalid={isBad("notes")}
          aria-describedby={isBad("notes") ? `${id}notes` : undefined}
          onChange={(e) => {
            onField("notes", e.target.value);
            touched("notes");
          }}
        />
      </Field>

      {addOns.length ? (
        <details className={styles.addons}>
          <summary>
            <span>
              Add-ons <small>{picked.length ? `${picked.length} added` : "(optional)"}</small>
            </span>
            <ChevronIcon />
          </summary>
          <div className={styles.chips} role="group" aria-label="Add-ons">
            {addOns.map((a) => (
              <label key={a.value}>
                <input
                  type="checkbox"
                  name="Add-ons"
                  value={a.value}
                  checked={chosen.includes(a.value)}
                  onChange={() => {
                    onExtra(a.value);
                    touched();
                  }}
                />
                <span>{a.label}</span>
              </label>
            ))}
          </div>
          <p className={styles.est} aria-live="polite">
            {estimate ? (
              <>
                With add-ons <b>{estimate}</b>
                <span>An estimate. We confirm the final quote by email.</span>
              </>
            ) : null}
          </p>
        </details>
      ) : null}

      <div className={styles.actions}>
        <button className="btn btn-primary" type="submit" disabled={phase !== "idle"}>
          {sendLabel(phase, "Send booking request")}
        </button>
        <span className={styles.fine}>Nothing to pay yet. We reply within a day.</span>
      </div>
      <Notes said={said} note={note} />
    </form>
  );
}

/* ---------- The quick question ---------- */

interface AskFormProps {
  formId: string;
  fields: Fields;
  onField: (name: FieldName, value: string) => void;
  onSent: (message: string) => void;
}

export function AskForm({ formId, fields, onField, onSent }: AskFormProps) {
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
    void send({ subject: formSubject("question", who), Name: who, email: mail, "Project details": asked });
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
      <Field label="Your question" required error={MSG.question} bad={isBad("question")} errorId={`${id}q`}>
        <textarea
          ref={question}
          name="Project details"
          placeholder="Ask about dates, prices, anything."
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
          {sendLabel(phase, "Send question")}
        </button>
        <span className={styles.fine}>We reply within a day.</span>
      </div>
      <Notes said={said} note={note} />
    </form>
  );
}
