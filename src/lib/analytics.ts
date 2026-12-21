import { track as vercelTrack } from "@vercel/analytics";

/**
 * Privacy-safe analytics. Only whitelisted events with fixed enum values can be sent,
 * so free text (the letter) has no path into analytics.
 */
type EventMap = {
  start_campaign: undefined;
  prompt_selected: { prompt: "doa" | "usaha" | "ingat" | "harapan" };
  preview_opened: undefined;
  letter_copied: undefined;
  letter_downloaded: undefined;
  card_generated: undefined;
  card_downloaded: undefined;
  card_shared: { method: "web_share" | "fallback_download" };
  calendar_downloaded: undefined;
  calendar_google_opened: undefined;
  campaign_completed: undefined;
};

const ALLOWED_VALUES: Record<string, readonly string[]> = {
  prompt: ["doa", "usaha", "ingat", "harapan"],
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
    /* analytics must never break the experience */
  }
}
