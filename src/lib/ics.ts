import type { Dict } from "./i18n";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");

/** RFC 5545: lines over 75 octets are folded, never inside a character (names can be in any script). */
function fold(line: string) {
  const size = new TextEncoder();
  let out = "";
  let used = 0;
  for (const ch of line) {
    const n = size.encode(ch).length;
    if (used + n > 73) {
      out += "\r\n ";
      used = 1;
    }
    out += ch;
    used += n;
  }
  return out;
}

/** 1 January 2028, 09:00 in Asia/Jakarta (UTC+7, no daylight saving). Never contains the letter. */
export function buildIcs(t: Dict["calendar"], now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Relax Baitullah//A Letter to My Future Self//ID", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE", "TZID:Asia/Jakarta", "BEGIN:STANDARD", "DTSTART:19700101T000000", "TZOFFSETFROM:+0700", "TZOFFSETTO:+0700", "TZNAME:WIB", "END:STANDARD", "END:VTIMEZONE",
    "BEGIN:VEVENT", `UID:${now.getTime()}-${Math.random().toString(36).slice(2)}@relaxbaitullah.com`, `DTSTAMP:${stamp}`,
    "DTSTART;TZID=Asia/Jakarta:20280101T090000", "DTEND;TZID=Asia/Jakarta:20280101T093000",
    `SUMMARY:${esc(t.title)}`, `DESCRIPTION:${esc(t.description)}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(t.title)}`, "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].map(fold).join("\r\n") + "\r\n";
}
