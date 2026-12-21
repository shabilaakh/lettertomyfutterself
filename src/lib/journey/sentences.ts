import { MAX_STORY } from "./content";

export const charCount = (s: string) => [...s].length;

/** Splits an entry into the user's own sentences. Nothing is rewritten, only trimmed. */
export function splitSentences(text: string): string[] {
  return text
    .split(/\n+/)
    .flatMap((line) => line.match(/[^.!?…]+(?:[.!?…]+["”’)]*|$)/g) ?? [])
    .map((s) => s.trim())
    .filter((s) => /[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(s));
}

/**
 * Starting suggestion for the Story: the first whole sentence that fits.
 * If none fits, the first sentence is returned untouched and the user shortens it.
 */
export function suggestStoryText(text: string): string {
  const all = splitSentences(text);
  return all.find((s) => charCount(s) <= MAX_STORY) ?? all[0] ?? text.trim();
}
