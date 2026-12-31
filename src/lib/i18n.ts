import id from "@/i18n/id.json";
import en from "@/i18n/en.json";

export type Lang = "id" | "en";
export type Dict = typeof id;

// Assigning en to Dict makes the build fail when an English key is missing.
export const DICTS: Record<Lang, Dict> = { id, en };

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ""));

/** "a", "a and b", "a, b, and c", with the joining words of the language. */
export const joinList = (items: string[], [two, last]: string[]) =>
  items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")}${items.length === 2 ? two : last}${items.at(-1)}`;

/** One clean line, at most 30 characters, with at least one letter. */
export const cleanName = (v: unknown) => {
  const s = typeof v === "string" ? [...v.replace(/[\p{C}{}<>]/gu, " ").replace(/\s+/g, " ").trim()].slice(0, 30).join("").trim() : "";
  return /\p{L}/u.test(s) ? s : "";
};

const named = new Map<string, Dict>();

/** The copy with {name} filled in. Before a name is known, "{name}" and the comma before it are dropped. */
export function dictFor(lang: Lang, name: string): Dict {
  const key = `${lang}:${name}`;
  const hit = named.get(key);
  if (hit) return hit;
  const walk = (v: unknown): unknown => {
    if (typeof v === "string") return name ? v.replaceAll("{name}", () => name) : v.replace(/,? ?\{name\}/g, "");
    if (Array.isArray(v)) return v.map(walk);
    return v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])) : v;
  };
  const made = walk(DICTS[lang]) as Dict;
  if (named.size > 40) named.clear();
  named.set(key, made);
  return made;
}
