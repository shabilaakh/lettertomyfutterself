/** Contact details for the letter gate. Shared by the form and the server, so both apply the same rules. */
export const cleanEmail = (v: unknown) => {
  const s = typeof v === "string" ? v.trim().toLowerCase() : "";
  return s.length <= 254 && /^[^\s@<>"',;]+@[^\s@<>"',;.]+(\.[^\s@<>"',;.]+)+$/.test(s) ? s : null;
};

/** 0812…, 62812… and +62812… all become +62812…; other countries need a leading +. */
export const cleanPhone = (v: unknown) => {
  if (typeof v !== "string" || !/^[+\d\s().-]+$/.test(v.trim())) return null;
  let s = v.replace(/[^\d+]/g, "");
  if (s.startsWith("0")) s = `+62${s.slice(1)}`;
  else if (s.startsWith("62")) s = `+${s}`;
  else if (s.startsWith("8")) s = `+62${s}`;
  return /^\+62[1-9]\d{7,11}$/.test(s) || /^\+(?!62)[1-9]\d{7,14}$/.test(s) ? s : null;
};

export type Lead = { name: string; email: string; phone: string; marketing: boolean; lang: string };
export type LeadResult = "ok" | "not_configured" | "failed";

export async function sendLead(lead: Lead): Promise<LeadResult> {
  try {
    const res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...lead, consent: true, followed: true }) });
    if (res.ok) return "ok";
    return res.status === 501 ? "not_configured" : "failed";
  } catch {
    return "failed";
  }
}
