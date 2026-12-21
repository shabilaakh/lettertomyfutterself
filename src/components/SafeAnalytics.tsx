"use client";

import { Analytics } from "@vercel/analytics/next";

/** Page views only; URLs are stripped of query and hash. Custom events carry fixed values. */
export default function SafeAnalytics() {
  return <Analytics beforeSend={(event) => ({ ...event, url: event.url.split("?")[0].split("#")[0] })} />;
}
