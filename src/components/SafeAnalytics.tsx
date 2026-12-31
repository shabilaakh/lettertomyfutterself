"use client";

import { Analytics } from "@vercel/analytics/next";
import { CARD_SOURCE } from "@/lib/config";

/** Page views only; URLs are stripped of query and hash, except the fixed tag of the card link. Custom events carry fixed values. */
export default function SafeAnalytics() {
  return <Analytics beforeSend={(event) => ({ ...event, url: event.url.split(/[?#]/)[0] + (event.url.includes(CARD_SOURCE) ? `?${CARD_SOURCE}` : "") })} />;
}
