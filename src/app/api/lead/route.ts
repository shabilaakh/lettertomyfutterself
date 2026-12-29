import { cleanName } from "@/lib/i18n";
import { cleanEmail, cleanPhone } from "@/lib/lead";

/**
 * Passes name, email, phone and consent to the Google Sheet through its Apps Script web app.
 * LEADS_WEBHOOK_URL stays on the server. Answers and letters are never accepted here:
 * only the fields named below are read, and nothing is logged.
 */
export async function POST(req: Request) {
  const fail = (status: number) => Response.json({ ok: false }, { status });
  // Browsers always send Origin on a cross-site POST.
  const origin = req.headers.get("origin");
  if (origin && origin.replace(/^https?:\/\//, "") !== req.headers.get("host")) return fail(403);

  const raw = await req.text();
  if (raw.length > 2000) return fail(413);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) ?? {};
  } catch {
    return fail(400);
  }
  const name = cleanName(body.name);
  const email = cleanEmail(body.email);
  const phone = cleanPhone(body.phone);
  if (!name || !email || !phone || body.consent !== true || body.followed !== true) return fail(400);

  const url = process.env.LEADS_WEBHOOK_URL;
  if (!url) return fail(501);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, marketing: body.marketing === true, lang: body.lang === "en" ? "en" : "id" }),
      signal: AbortSignal.timeout(15000),
    });
    // Apps Script answers 200 even for its own errors, so the body decides.
    const result = await res.json();
    return result?.ok === true ? Response.json({ ok: true }) : fail(502);
  } catch {
    return fail(502);
  }
}
