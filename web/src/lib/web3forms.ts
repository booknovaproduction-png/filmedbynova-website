// Sends a form to Web3Forms from the browser, the way the old site did, and remembers
// where each visitor came from so every enquiry says how it found the studio.
import { site } from "@/data/site";
import { saveLead } from "@/lib/leads";

export interface FormResult {
  ok: boolean;
  /** What Web3Forms said, when it said anything. */
  message?: string;
}

export interface VisitorSource {
  /** UTM tags, the referring site, or "Direct". */
  from: string;
  /** The first page opened in this browser session. */
  landing: string;
}

const SOURCE_KEY = "nova_src";
const FROM_NAME = "Filmed by Nova website";
/** Where Web3Forms sends the browser after a plain HTML post. */
const SENT_PAGE = `${site.url}/book/?sent=1`;

function isSource(v: unknown): v is VisitorSource {
  if (typeof v !== "object" || v === null) return false;
  const s = v as Record<string, unknown>;
  return typeof s.from === "string" && typeof s.landing === "string";
}

/**
 * Where this visitor came from. Worked out once per browser session and then kept,
 * so call it on the first page they open (the booking sheet does) as well as when sending.
 */
export function visitorSource(): VisitorSource | null {
  if (typeof window === "undefined") return null;
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(SOURCE_KEY) ?? "null");
    if (isSource(saved)) return saved;
    const q = new URLSearchParams(window.location.search);
    let ref = "";
    try {
      ref = document.referrer ? new URL(document.referrer).hostname : "";
    } catch {
      ref = "";
    }
    if (ref === window.location.hostname) ref = "";
    const utm = ["utm_source", "utm_medium", "utm_campaign"]
      .map((k) => q.get(k))
      .filter(Boolean)
      .join(" / ");
    const src: VisitorSource = { from: utm || ref || "Direct", landing: window.location.pathname };
    sessionStorage.setItem(SOURCE_KEY, JSON.stringify(src));
    return src;
  } catch {
    return null;
  }
}

/** The subject line the studio sees, such as "New booking request · Sam Lee · Video". */
export function formSubject(kind: string, name: string, service = ""): string {
  return `New ${kind} · ${name}${service ? ` · ${service}` : ""}`;
}

/**
 * Everything that gets posted: the form key first, then the caller's fields in the order given
 * (empty ones are left out), then where the visitor came from.
 */
export function formPayload(fields: Record<string, string>): Record<string, string> {
  const { subject, from_name: fromName, ...rest } = fields;
  const out: Record<string, string> = { access_key: site.formKey };
  if (subject) out.subject = subject;
  out.from_name = fromName || FROM_NAME;
  for (const [k, v] of Object.entries(rest)) {
    if (v !== "") out[k] = v;
  }
  const src = visitorSource();
  if (src) {
    out["Found us via"] = src.from;
    out["First page"] = src.landing;
  }
  return out;
}

/**
 * Posts the fields to Web3Forms as JSON, and keeps a copy in the database. Never throws.
 * `ok` is false when the network fails, the request takes longer than `timeoutMs`, or Web3Forms turns it down.
 */
export async function submitForm(fields: Record<string, string>, timeoutMs = 20000): Promise<FormResult> {
  const payload = formPayload(fields);
  saveLead(payload);
  const ctrl = new AbortController();
  const limit = window.setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(site.formEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    let reply: { success?: unknown; message?: unknown } = {};
    try {
      reply = (await res.json()) as typeof reply;
    } catch {
      reply = {};
    }
    const message = typeof reply.message === "string" ? reply.message : undefined;
    const refused = reply.success === false || String(reply.success) === "false";
    return { ok: res.ok && !refused, message };
  } catch {
    return { ok: false };
  } finally {
    window.clearTimeout(limit);
  }
}

/**
 * Plan B for when `submitForm` fails: an ordinary HTML form post, which leaves the page.
 * Web3Forms then sends the visitor to /book/?sent=1, which shows the confirmation.
 */
export function submitFormClassic(fields: Record<string, string>): void {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = site.formEndpoint;
  form.hidden = true;
  for (const [name, value] of Object.entries({ ...formPayload(fields), redirect: SENT_PAGE })) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}
