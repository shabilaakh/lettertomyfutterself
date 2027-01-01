import { SITE_ADDRESS } from "./config";
import { dictFor, type Lang } from "./i18n";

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

/** Same text for everyone: no name and nothing from the letter, because it opens in another service. */
const event = (lang: Lang) => {
  const c = dictFor(lang, "").calendar;
  return { title: c.title, description: `${c.description}\n\nhttps://${SITE_ADDRESS}` };
};

/** Opens Google Calendar with the event filled in; the participant only presses save. */
export const googleUrl = (lang: Lang) => {
  const { title, description } = event(lang);
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: title, dates: "20280101T090000/20280101T093000", ctz: "Asia/Jakarta", details: description })}`;
};

/** Served as text/calendar, so iPhone and iPad open "Add to Calendar" straight away. */
export const icsPath = (lang: Lang) => `/pengingat/${lang}.ics`;

/** 1 January 2028, 09:00 in Asia/Jakarta (UTC+7, no daylight saving). */
export function buildIcs(lang: Lang) {
  const t = event(lang);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Relax Baitullah//A Letter to My Future Self//ID", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE", "TZID:Asia/Jakarta", "BEGIN:STANDARD", "DTSTART:19700101T000000", "TZOFFSETFROM:+0700", "TZOFFSETTO:+0700", "TZNAME:WIB", "END:STANDARD", "END:VTIMEZONE",
    "BEGIN:VEVENT", `UID:letter-to-my-future-self-2028-${lang}@relaxbaitullah.com`, "DTSTAMP:20270101T000000Z",
    "DTSTART;TZID=Asia/Jakarta:20280101T090000", "DTEND;TZID=Asia/Jakarta:20280101T093000",
    `SUMMARY:${esc(t.title)}`, `DESCRIPTION:${esc(t.description)}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(t.title)}`, "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].map(fold).join("\r\n") + "\r\n";
}
