import type { Dict } from "./i18n";

/**
 * Rule-based reflection engine. Works on question and answer IDs only, never on display text,
 * so both languages always give the same result. Free text is not analysed.
 * Weights: 2 = the answer is mainly about this theme, 1 = it also touches it.
 */
export type QuestionId = keyof Dict["questions"];
export type ThemeId = keyof Dict["themes"];
/** Text and single choices are a string; questions with `pick` hold a list of IDs in the order chosen. */
export type Answers = Partial<Record<QuestionId, string | string[]>>;
type Weights = Partial<Record<ThemeId, number>>;

export const QUESTIONS: readonly { id: QuestionId; stage: 0 | 1 | 2 | 3; kind: "choice" | "text"; max?: number; pick?: number }[] = [
  { id: "stage1_q1", stage: 0, kind: "choice" },
  { id: "stage1_q2", stage: 0, kind: "choice" },
  { id: "stage1_q3", stage: 0, kind: "text", max: 100 },
  { id: "stage2_q1", stage: 1, kind: "choice", pick: 2 },
  { id: "stage2_q2", stage: 1, kind: "choice", pick: 2 },
  { id: "stage2_q3", stage: 1, kind: "text", max: 600 },
  { id: "stage3_q1", stage: 2, kind: "choice", pick: 3 },
  { id: "stage3_q2", stage: 2, kind: "choice", pick: 3 },
  { id: "stage3_q3", stage: 2, kind: "text", max: 600 },
  { id: "stage4_q1", stage: 3, kind: "choice" },
  { id: "stage4_q2", stage: 3, kind: "text", max: 600 },
  { id: "stage4_q3", stage: 3, kind: "choice" },
];

export const WEIGHTS: Partial<Record<QuestionId, Record<string, Weights>>> = {
  stage1_q1: {
    changed_view: { growth: 2, direction: 1 },
    hard_time: { resilience: 2 },
    true_happiness: { gratitude: 2 },
    someone_meaningful: { connection: 2, gratitude: 1 },
    brave_decision: { growth: 2, resilience: 1 },
    unimagined: { acceptance: 2, direction: 1 },
  },
  stage1_q2: {
    stronger: { resilience: 2 },
    let_go: { acceptance: 2 },
    not_all_now: { acceptance: 2, direction: 1 },
    treat_better: { selfcare: 2 },
    begin_again: { resilience: 2 },
    still_learning: { direction: 2 },
    // Proposed mapping, waiting for the owner's approval.
    allah_helped: { spirituality: 2 },
  },
  stage2_q1: {
    uncertainty: { direction: 2, acceptance: 1 },
    expectations: { selfcare: 2, acceptance: 1 },
    relationships: { connection: 2 },
    career: { growth: 2 },
    purpose: { direction: 2 },
    self_peace: { selfcare: 2, acceptance: 1 },
  },
  stage2_q2: {
    kept_trying: { resilience: 2 },
    tried_again: { resilience: 2 },
    present_for_loved: { connection: 2 },
    hard_choices: { growth: 2 },
    accepting: { acceptance: 2 },
    day_by_day: { resilience: 1, selfcare: 1 },
  },
  stage3_q1: {
    kindness: { connection: 1, gratitude: 1 },
    curiosity: { growth: 2 },
    courage: { growth: 1, resilience: 1 },
    faith: { spirituality: 2 },
    care_for_others: { connection: 2 },
    ability_restart: { resilience: 2 },
    see_good: { gratitude: 2 },
  },
  stage3_q2: {
    clear_purpose: { direction: 2, growth: 1 },
    meaningful_bonds: { connection: 2 },
    keep_growing: { growth: 2 },
    freedom: { direction: 1, growth: 1 },
    close_to_allah: { spirituality: 2 },
    benefit_others: { connection: 1, growth: 1 },
    everyday_calm: { gratitude: 2, selfcare: 1 },
  },
  stage4_q1: {
    new_chance: { resilience: 2 },
    deeper_bonds: { connection: 2 },
    career_growth: { growth: 2 },
    time_loved: { connection: 2, gratitude: 1 },
    better_self_bond: { selfcare: 2 },
    closer_to_allah: { spirituality: 2 },
    courage_delayed: { growth: 2, resilience: 1 },
  },
  stage4_q3: {
    no_rush: { selfcare: 2, acceptance: 1 },
    surrender_outcome: { acceptance: 1, spirituality: 1 },
    progress_stays: { resilience: 2 },
    always_restart: { resilience: 2 },
    not_lost: { direction: 2, acceptance: 1 },
    good_in_every: { gratitude: 2 },
  },
};

export const THEME_ORDER: readonly ThemeId[] = ["direction", "resilience", "acceptance", "connection", "growth", "spirituality", "selfcare", "gratitude"];

/** Chosen option IDs of one question, as a list. */
export const picks = (answers: Answers, id: QuestionId): string[] => {
  const v = answers[id];
  return Array.isArray(v) ? v : v ? [v] : [];
};

/** Divisible by 1, 2 and 3, so shared weights stay whole numbers and ties stay exact. */
const UNIT = 6;

export type Scored = { id: ThemeId; score: number; from: { question: QuestionId; answer: string }[] };

/**
 * Ranked themes. Ties: the theme scored by the latest question wins (stage 4 looks ahead,
 * so it counts most), then the next latest, then THEME_ORDER.
 * Several answers to one question share its weight, so choosing more never favours a theme.
 */
export function scoreThemes(answers: Answers): Scored[] {
  const rows = THEME_ORDER.map((id) => ({
    id,
    // Weight per question, latest question first: used for the total and the tie-break.
    trail: [...QUESTIONS].reverse().map((q) => {
      const chosen = picks(answers, q.id);
      return chosen.reduce((n, a) => n + ((WEIGHTS[q.id]?.[a]?.[id] ?? 0) * UNIT) / chosen.length, 0);
    }),
    from: QUESTIONS.flatMap((q) => picks(answers, q.id).filter((a) => WEIGHTS[q.id]?.[a]?.[id]).map((answer) => ({ question: q.id, answer }))),
  }));
  return rows
    .map((r) => ({ ...r, score: r.trail.reduce((a, b) => a + b, 0) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => {
      if (a.score !== b.score) return b.score - a.score;
      for (let i = 0; i < a.trail.length; i++) if (a.trail[i] !== b.trail[i]) return b.trail[i] - a.trail[i];
      return THEME_ORDER.indexOf(a.id) - THEME_ORDER.indexOf(b.id);
    })
    .map(({ id, score, from }) => ({ id, score: score / UNIT, from }));
}

/** Dominant theme plus one or two secondary themes (a third needs a score of at least 2). */
export function reflect(answers: Answers): Scored[] {
  const all = scoreThemes(answers);
  return all.filter((t, i) => i < 2 || (i === 2 && t.score >= 2));
}

export function isValidAnswer(id: QuestionId, value: unknown): value is string {
  const q = QUESTIONS.find((x) => x.id === id);
  if (!q || typeof value !== "string") return false;
  return q.kind === "text" ? value.length <= q.max! : Object.hasOwn(WEIGHTS[id] ?? {}, value);
}

/** A saved answer in today's shape: sessions from before multiple choice hold one ID, which becomes a list of one. */
export function cleanAnswer(id: QuestionId, value: unknown): string | string[] | undefined {
  const pick = QUESTIONS.find((x) => x.id === id)?.pick;
  const list = [...new Set(Array.isArray(value) ? value : [value])].filter((v): v is string => isValidAnswer(id, v));
  if (!pick) return list[0];
  return list.length ? list.slice(0, pick) : undefined;
}

export const firstUnanswered = (answers: Answers) => QUESTIONS.findIndex((q) => q.kind === "choice" && !picks(answers, q.id).length);
