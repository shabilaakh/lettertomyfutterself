/**
 * Campaign configuration. Copy and flags live here so they change without touching screens.
 */

export const OPEN_DATE_LABEL = "January 1, 2028";

export const DESCRIPTOR = "A Thoughtful Umrah Travel Companion";

/**
 * Primary tagline. Hidden (decision 21 Dec 2026). Set NEXT_PUBLIC_SHOW_TAGLINE=true to show it.
 */
export const TAGLINE = process.env.NEXT_PUBLIC_TAGLINE ?? "Berangkat dengan Tenang, Pulang dengan Makna.";
export const SHOW_TAGLINE = process.env.NEXT_PUBLIC_SHOW_TAGLINE === "true";

export const INSTAGRAM_URL = "https://www.instagram.com/relaxbaitullah/";
export const INSTAGRAM_HANDLE = "@relaxbaitullah";

/** Draft mode: shows the "Draf uji" strip and keeps search engines out. */
export const IS_DRAFT = process.env.NEXT_PUBLIC_DRAFT !== "false";

export const REFLECTION_PROMPTS = [
  { id: "doa", text: "Apa satu doa yang ingin terus kamu panjatkan?" },
  { id: "usaha", text: "Apa yang ingin kamu usahakan dengan lebih sungguh-sungguh?" },
  { id: "ingat", text: "Apa satu hal yang tidak ingin kamu lupakan?" },
  { id: "harapan", text: "Apa harapan yang masih ingin kamu jaga?" },
] as const;

export type PromptId = (typeof REFLECTION_PROMPTS)[number]["id"];

export const EDITOR_PLACEHOLDER = "I hope you still remember...\n\nWrite your letter here.\n\nWith love,\nYour past self.";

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

/** Calendar reminder (client-side .ics, floating local time). */
export const CALENDAR = {
  title: "Read My Letter to My Future Self",
  description: "Open the letter you wrote to your future self. Take a moment to read it again.",
  start: "20280101T090000",
  end: "20280101T091500",
};
