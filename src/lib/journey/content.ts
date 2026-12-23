import { INSTAGRAM_URL } from "@/lib/config";

/** Copy and structure for Before the Journey. Edit here; screens read from this file. */

export type JourneyId = "reflection" | "preparation";
export type CategoryId =
  | "pause"
  | "intention"
  | "gratitude"
  | "umrah-intention"
  | "learn"
  | "preparation-notes"
  | "questions";

export type Category = {
  id: CategoryId;
  journey: JourneyId;
  name: string;
  hint: string;
  prompts: readonly string[];
};

export const JOURNEYS: Record<JourneyId, { name: string; line: string; cta: string }> = {
  reflection: {
    name: "Reflection Journey",
    line: "For moments when you need a little space to pause and reflect.",
    cta: "Explore Reflection",
  },
  preparation: {
    name: "Preparation Journey",
    line: "For when you are thinking about Umrah and want to start preparing.",
    cta: "Start Preparing",
  },
};

/**
 * Prompts ask, they never teach: no rulings, no evidence quoted, no promise of an outcome.
 * Anything with religious content must be reviewed by the appointed ustadz before it is added here.
 */
export const CATEGORIES: readonly Category[] = [
  {
    id: "pause",
    journey: "reflection",
    name: "Pause & Reflect",
    hint: "Untuk hal yang sedang kamu pikirkan.",
    prompts: [
      "Apa yang belakangan ini ada di pikiranmu?",
      "Bagian mana dari hari ini yang ingin kamu ingat?",
      "Apa yang sedang ingin kamu pahami pelan-pelan?",
    ],
  },
  {
    id: "intention",
    journey: "reflection",
    name: "My Intention",
    hint: "Untuk niat yang ingin kamu jaga.",
    prompts: [
      "Apa satu niat yang ingin kamu jaga?",
      "Kenapa niat ini penting buatmu?",
      "Langkah kecil apa yang bisa kamu mulai minggu ini?",
    ],
  },
  {
    id: "gratitude",
    journey: "reflection",
    name: "My Gratitude",
    hint: "Untuk hal yang kamu syukuri.",
    prompts: [
      "Apa yang kamu syukuri hari ini?",
      "Siapa yang ingin kamu doakan karena kebaikannya?",
      "Hal kecil apa yang sering luput kamu syukuri?",
    ],
  },
  {
    id: "umrah-intention",
    journey: "preparation",
    name: "My Umrah Intention",
    hint: "Untuk alasanmu ingin berangkat.",
    prompts: [
      "Apa yang membuatmu ingin berangkat Umrah?",
      "Siapa yang ingin kamu ajak, dan kenapa?",
      "Doa apa yang ingin kamu bawa ke sana?",
    ],
  },
  {
    id: "learn",
    journey: "preparation",
    name: "What I Need to Learn",
    hint: "Untuk hal yang ingin kamu pelajari dulu.",
    prompts: [
      "Bagian mana dari ibadah Umrah yang belum kamu pahami?",
      "Apa yang sudah kamu tahu, dan apa yang masih ragu?",
      "Kepada siapa kamu bisa belajar atau bertanya?",
    ],
  },
  {
    id: "preparation-notes",
    journey: "preparation",
    name: "My Preparation Notes",
    hint: "Untuk catatan persiapanmu.",
    prompts: [
      "Apa yang perlu kamu urus lebih dulu?",
      "Bagaimana kamu ingin menyiapkan fisik dan waktumu?",
      "Apa yang perlu dibicarakan dengan keluarga?",
    ],
  },
  {
    id: "questions",
    journey: "preparation",
    name: "My Questions About Umrah",
    hint: "Untuk pertanyaan yang belum terjawab.",
    prompts: [
      "Apa yang ingin kamu tanyakan tentang Umrah?",
      "Informasi apa yang masih sulit kamu temukan?",
      "Apa yang perlu jelas sebelum kamu memilih travel?",
    ],
  },
];

export const categoryById = (id: CategoryId): Category => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
export const isCategoryId = (v: unknown): v is CategoryId => CATEGORIES.some((c) => c.id === v);

export const MAX_ENTRY = 5000;
export const MAX_STORY = 240;
export const MAX_TITLE = 32;

/**
 * One quiet, contextual line about Relax per category. Points to Instagram until
 * dedicated content pages exist; change `href` per row when they do.
 */
export const RELAX_LINKS: Record<CategoryId, { text: string; cta: string; href: string }> = {
  pause: { text: "Kalau kamu suka ruang seperti ini, Relax Baitullah juga ada di Instagram.", cta: "Lihat Relax Baitullah", href: INSTAGRAM_URL },
  intention: { text: "Kalau kamu suka ruang seperti ini, Relax Baitullah juga ada di Instagram.", cta: "Lihat Relax Baitullah", href: INSTAGRAM_URL },
  gratitude: { text: "Kalau kamu suka ruang seperti ini, Relax Baitullah juga ada di Instagram.", cta: "Lihat Relax Baitullah", href: INSTAGRAM_URL },
  "umrah-intention": { text: "Sedang memikirkan Umrah? Kamu bisa mengenal Relax Baitullah dulu, pelan-pelan.", cta: "Kenali Relax Baitullah", href: INSTAGRAM_URL },
  learn: { text: "Ada bagian ibadah yang ingin kamu pahami? Kamu bisa menanyakannya ke Relax Baitullah.", cta: "Tanya lewat Instagram", href: INSTAGRAM_URL },
  "preparation-notes": { text: "Ingin membicarakan persiapan Umrahmu? Kamu bisa mulai dari Relax Baitullah.", cta: "Tanya lewat Instagram", href: INSTAGRAM_URL },
  questions: { text: "Pertanyaanmu bisa kamu sampaikan langsung ke Relax Baitullah.", cta: "Tanya lewat Instagram", href: INSTAGRAM_URL },
};
