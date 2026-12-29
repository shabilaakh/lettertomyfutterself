import type { Answers, QuestionId } from "./engine";
import { fill, type Dict } from "./i18n";

/** Puts the participant's own words in quotes, unchanged, with one closing full stop if needed. */
function quote(raw: string) {
  const x = raw.trim();
  return `“${x}”${/[.!?…]$/.test(x) ? "" : "."}`;
}

/**
 * Builds the letter from the chosen answers and free text. Blank answers are skipped.
 * It only restates what was chosen or written, so it never invents an event.
 */
export function buildLetter(answers: Answers, t: Dict, createdAt: string): string {
  const line = (id: QuestionId): string => {
    const value = answers[id]?.trim();
    if (!value) return "";
    const q = t.questions[id] as { letter?: string; options?: Record<string, { letter: string }> };
    if (q.options) return q.options[value]?.letter ?? "";
    // Function replacement: "$&" typed by a participant must stay literal.
    return (q.letter ?? "").replace("{x}", () => quote(value));
  };
  const para = (...ids: QuestionId[]) => ids.map(line).filter(Boolean).join(" ");
  const date = new Date(createdAt).toLocaleDateString(t.meta.locale, { day: "numeric", month: "long", year: "numeric" });

  return [
    t.letter.greeting,
    fill(t.letter.opening, { date }),
    para("stage1_q1", "stage1_q2", "stage1_q3"),
    para("stage2_q1", "stage2_q2"),
    para("stage2_q3"),
    para("stage3_q1", "stage3_q2"),
    para("stage3_q3"),
    para("stage4_q1", "stage4_q2"),
    [para("stage4_q3"), t.letter.closing].filter(Boolean).join(" "),
    t.letter.sign,
  ]
    .filter(Boolean)
    .join("\n\n");
}
