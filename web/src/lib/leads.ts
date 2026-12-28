// Keeps a copy of every form in the studio's Supabase database, beside the email Web3Forms sends.
// The key is public by design: it can add a request, but it cannot read, change or delete one.
const TABLE = "https://tobqoiwunqskndrlhshy.supabase.co/rest/v1/booking_requests";
const PUBLIC_KEY = "sb_publishable_ihDwSt2EREaXc-6WraVYJg_8EzyOHbM";

/** Form field, database column, and the longest text the column takes. */
const COLUMNS = [
  ["Name", "name", 200],
  ["email", "email", 320],
  ["Phone", "phone", 60],
  ["Business", "business", 200],
  ["Planning", "planning", 200],
  ["Service", "service", 200],
  ["Package", "package", 200],
  ["Add-ons", "add_ons", 500],
  ["Estimated total", "estimated_total", 200],
  ["Date", "shoot_date", 10],
  ["Location", "location", 200],
  ["Budget", "budget", 60],
  ["Project details", "details", 5000],
  ["Heard about us", "heard_about_us", 100],
  ["Found us via", "found_via", 300],
  ["First page", "first_page", 300],
] as const;

/** Saves a copy of a form. Never throws and never holds up the visitor: the email is what counts. */
export function saveLead(payload: Record<string, string>): void {
  const kind = /^New (booking request|question|enquiry) /.exec(payload.subject ?? "")?.[1];
  if (!kind) return;
  const row: Record<string, string> = { kind };
  for (const [field, column, max] of COLUMNS) {
    const value = payload[field];
    if (value) row[column] = value.slice(0, max);
  }
  try {
    void fetch(TABLE, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: PUBLIC_KEY, Prefer: "return=minimal" },
      body: JSON.stringify(row),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // The email still goes out.
  }
}
