import { track as vercelTrack } from "@vercel/analytics";

/** Anonymous events only. No properties can be passed, so answers have no path into analytics. */
export type EventName = "reflection_started" | "reflection_completed" | "letter_unlocked" | "letter_downloaded" | "share_card_downloaded" | "personal_card_downloaded";

export function track(event: EventName) {
  try {
    vercelTrack(event);
  } catch {
    /* analytics must never break the experience */
  }
}
