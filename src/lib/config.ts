/**
 * Campaign configuration. Everything a non-developer may need to switch
 * lives here, so copy and flags change without touching the screens.
 */

export const OPEN_DATE_LABEL = "January 1, 2028";
export const OPEN_DATE_ISO = "2028-01-01";

export const MAX_LETTER_CHARS = 2000;
export const MAX_SIGNATURE_CHARS = 20;

/** Brand descriptor (Brand Book V3). */
export const DESCRIPTOR = "A Thoughtful Umrah Travel Companion.";

/**
 * Primary tagline. Hidden by default: the tagline is not yet approved for use
 * (tested 18 Dec 2026, see project notes). Set NEXT_PUBLIC_SHOW_TAGLINE=true to show it.
 */
export const TAGLINE = process.env.NEXT_PUBLIC_TAGLINE ?? "Berangkat dengan Tenang, Pulang dengan Makna.";
export const SHOW_TAGLINE = process.env.NEXT_PUBLIC_SHOW_TAGLINE === "true";

/**
 * Option B (Save until 2028) stays disabled until the retention system
 * (consent, email verification, encryption, deletion) is built and tested.
 */
export const RETENTION_ENABLED = false;

/** Where "Return to Relax Baitullah" goes. Never an Umrah sales page by default. */
export const RETURN_URL = process.env.NEXT_PUBLIC_RETURN_URL ?? "https://www.instagram.com/relaxbaitullah/";
export const INSTAGRAM_URL = "https://www.instagram.com/relaxbaitullah/";
export const INSTAGRAM_HANDLE = "@relaxbaitullah";

/** Draft mode: shows a small "Draf uji" badge and keeps search engines out. */
export const IS_DRAFT = process.env.NEXT_PUBLIC_DRAFT !== "false";

export const REFLECTION_PROMPTS = [
  { id: "doa", text: "Apa satu doa yang ingin terus kamu panjatkan?" },
  { id: "usaha", text: "Apa yang ingin kamu usahakan dengan lebih sungguh-sungguh?" },
  { id: "ingat", text: "Apa satu hal yang tidak ingin kamu lupakan?" },
  { id: "harapan", text: "Apa harapan yang masih ingin kamu jaga?" },
  { id: "pesan", text: "Apa yang ingin kamu sampaikan kepada dirimu di masa depan?" },
] as const;

export type PromptId = (typeof REFLECTION_PROMPTS)[number]["id"];

/** Card copy. Religious lines are pending ustadz review before public launch. */
export const CARD_COPY = {
  eyebrow: "A LETTER TO MY FUTURE SELF",
  date: OPEN_DATE_LABEL,
  verse: ["For the prayers I whispered,", "the intentions I kept,", "and the person I'm still becoming."],
  prayer: ["May Allah guide every step", "towards what is good."],
  reminder: "A little reminder from my past self.",
  brand: "RELAX BAITULLAH",
  descriptor: DESCRIPTOR,
};
