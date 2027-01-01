import { QUESTIONS, cleanAnswer, type Answers } from "./engine";
import { cleanName, type Lang } from "./i18n";

/** Saved in this browser only, until the participant deletes it or finishes. No expiry. */
const KEY = "relax.reflection.v1";

export const STEPS = ["opening", "name", "question", "result", "letter", "unlock", "edit", "card", "done"] as const;
export type Step = (typeof STEPS)[number];
export const TEMPLATES = ["amplop", "kertas", "hening"] as const;
export type Template = (typeof TEMPLATES)[number];

export type Result = { id: string; score: number }[];

export type Session = {
  version: 1;
  lang: Lang;
  name: string;
  step: Step;
  question: number;
  answers: Answers;
  createdAt: string;
  /** When the last question was finished; this is the date on the share card. */
  completedAt: string | null;
  /** Snapshot of the last generated result and letter (always rebuilt from the answers on use). */
  result: Result | null;
  generatedLetter: string | null;
  /** The participant's version. Null until they change something. */
  editedLetter: string | null;
  /** Generated text at the moment editing began, to notice later changes in answers or language. */
  editedFrom: string | null;
  /** True after the contact form was accepted. The email and phone number are never kept here. */
  unlocked: boolean;
  card: "share" | "personal";
  template: Template;
  /** Share card: name on or off, and which of the chosen "hold on to" answers it shows. */
  showName: boolean;
  cardLine: string | null;
};

export const newSession = (lang: Lang): Session => ({
  version: 1, lang, name: "", step: "opening", question: 0, answers: {}, createdAt: new Date().toISOString(), completedAt: null,
  result: null, generatedLetter: null, editedLetter: null, editedFrom: null, unlocked: false, card: "share", template: "kertas", showName: true, cardLine: null,
});

export type Loaded = { state: "empty" | "found" | "corrupt" | "unavailable"; session: Session | null };

export function loadSession(): Loaded {
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
    localStorage.setItem(`${KEY}.test`, "1");
    localStorage.removeItem(`${KEY}.test`);
  } catch {
    return { state: "unavailable", session: null };
  }
  if (!raw) return { state: "empty", session: null };
  try {
    const s = JSON.parse(raw) as Session;
    // Sessions saved before the contact step had one more screen.
    if ((s.step as string) === "downloads") s.step = "card";
    if (s.version !== 1 || !STEPS.includes(s.step) || Number.isNaN(Date.parse(s.createdAt))) throw new Error("bad session");
    const text = (v: unknown) => (typeof v === "string" ? v : null);
    const answers: Answers = {};
    for (const q of QUESTIONS) {
      const a = cleanAnswer(q.id, s.answers?.[q.id]);
      if (a !== undefined) answers[q.id] = a;
    }
    return {
      state: "found",
      session: {
        ...newSession(s.lang === "en" ? "en" : "id"),
        name: cleanName(s.name), step: s.step, createdAt: s.createdAt, completedAt: Number.isNaN(Date.parse(s.completedAt ?? "")) ? null : s.completedAt, answers,
        question: Math.min(Math.max(Number(s.question) || 0, 0), QUESTIONS.length - 1),
        editedLetter: text(s.editedLetter), editedFrom: text(s.editedFrom), unlocked: s.unlocked === true,
        card: s.card === "personal" ? "personal" : "share",
        template: TEMPLATES.includes(s.template) ? s.template : "kertas",
        showName: s.showName !== false, cardLine: text(s.cardLine),
      },
    };
  } catch {
    return { state: "corrupt", session: null };
  }
}

export function saveSession(s: Session): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing was stored */
  }
}
