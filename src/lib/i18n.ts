import id from "@/i18n/id.json";
import en from "@/i18n/en.json";

export type Lang = "id" | "en";
export type Dict = typeof id;

// Assigning en to Dict makes the build fail when an English key is missing.
export const DICTS: Record<Lang, Dict> = { id, en };

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ""));
