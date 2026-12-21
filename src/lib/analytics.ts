import { track as vercelTrack } from "@vercel/analytics";

/**
 * Privacy-safe analytics.
 *
 * Only the events and property values listed here can be sent. Free text
 * (the letter, the prompt answers, the signature) has no path into this
 * function: every property is a fixed enum, so a letter cannot leak even
 * through a coding mistake elsewhere.
 */
type EventMap = {
  start_letter: undefined;
  prompt_selected: { prompt: "doa" | "usaha" | "ingat" | "harapan" | "pesan" };
  reflection_skipped: undefined;
  preview_opened: undefined;
  privacy_option_selected: { option: "card_only" };
  card_generated: { with_signature: "yes" | "no" };
  card_downloaded: undefined;
  card_shared: { method: "web_share" | "fallback_download" };
  campaign_completed: undefined;
};

const ALLOWED_VALUES: Record<string, readonly string[]> = {
  prompt: ["doa", "usaha", "ingat", "harapan", "pesan"],
  option: ["card_only"],
  with_signature: ["yes", "no"],
  method: ["web_share", "fallback_download"],
};

export function track<K extends keyof EventMap>(event: K, props?: EventMap[K]) {
  const safe: Record<string, string> = {};
  if (props) {
    for (const [key, value] of Object.entries(props as Record<string, string>)) {
      if (ALLOWED_VALUES[key]?.includes(value)) safe[key] = value;
    }
  }
  try {
    vercelTrack(event, safe);
  } catch {
    // Analytics must never break the experience.
  }
}
