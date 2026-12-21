import { CALENDAR } from "./config";
import { downloadBlob } from "./download-letter";

/**
 * Calendar reminder for 1 January 2028, 09:00 in the participant's own timezone
 * (floating local time: no TZID, no "Z"). It never contains the letter.
 */
export function buildIcs(now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const uid = `${now.getTime()}-${Math.random().toString(36).slice(2)}@letter.relaxbaitullah`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Relax Baitullah//A Letter to My Future Self//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${CALENDAR.start}`,
    `DTEND:${CALENDAR.end}`,
    `SUMMARY:${CALENDAR.title}`,
    `DESCRIPTION:${CALENDAR.description.replace(/,/g, "\\,")}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${CALENDAR.title}`,
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export function downloadIcs() {
  downloadBlob(new Blob([buildIcs()], { type: "text/calendar;charset=utf-8" }), "read-my-letter-2028.ics");
}

export function googleCalendarUrl() {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: CALENDAR.title,
    dates: `${CALENDAR.start}/${CALENDAR.end}`,
    details: CALENDAR.description,
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}
