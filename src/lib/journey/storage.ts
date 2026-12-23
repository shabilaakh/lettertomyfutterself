import { isCategoryId, type CategoryId } from "./content";

/** Journal storage: this browser's localStorage only. Nothing here touches the network. */

export type Entry = {
  id: string;
  category: CategoryId;
  prompt: string;
  text: string;
  createdAt: number;
  updatedAt: number;
};

export type Draft = Pick<Entry, "prompt" | "text">;

const ENTRIES_KEY = "relax.before-the-journey.entries.v1";
const DRAFTS_KEY = "relax.before-the-journey.drafts.v1";

function isEntry(v: unknown): v is Entry {
  const e = v as Entry;
  return (
    !!e &&
    typeof e.id === "string" &&
    typeof e.text === "string" &&
    typeof e.prompt === "string" &&
    typeof e.createdAt === "number" &&
    typeof e.updatedAt === "number" &&
    isCategoryId(e.category)
  );
}

export function loadEntries(): Entry[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(ENTRIES_KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter(isEntry).sort((a, b) => b.updatedAt - a.updatedAt) : [];
  } catch {
    return [];
  }
}

/** Returns false when the browser refuses to store (private mode, storage full or blocked). */
function writeEntries(entries: Entry[]): boolean {
  try {
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
    return true;
  } catch {
    return false;
  }
}

/** Re-reads before writing, so an entry saved in another tab is not lost. */
export function saveEntry(entry: Entry): boolean {
  return writeEntries([entry, ...loadEntries().filter((e) => e.id !== entry.id)]);
}

export function deleteEntry(id: string): boolean {
  return writeEntries(loadEntries().filter((e) => e.id !== id));
}

/** Unsaved writing, kept per category (new entry) or per entry (edit) so nothing overwrites anything else. */
type Drafts = Record<string, Draft>;

function loadDrafts(): Drafts {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(DRAFTS_KEY) ?? "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Drafts) : {};
  } catch {
    return {};
  }
}

export function loadDraft(key: string): Draft | null {
  const d = loadDrafts()[key];
  return d && typeof d.text === "string" && typeof d.prompt === "string" ? d : null;
}

export function saveDraft(key: string, draft: Draft | null) {
  const drafts = loadDrafts();
  if (draft && draft.text.trim()) drafts[key] = draft;
  else delete drafts[key];
  try {
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
  } catch {
    /* a lost draft must never interrupt writing */
  }
}

export function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
