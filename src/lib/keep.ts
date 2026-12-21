import { OPEN_DATE_ISO, OPEN_DATE_LABEL } from "./config";

/** Helpers that save files to the participant's own device. Nothing is uploaded. */

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function letterAsText(letter: string) {
  return `Dear Future Me,\n\n${letter.trim()}\n\n${OPEN_DATE_LABEL}\n`;
}

/** A calendar reminder for opening day. It never contains the letter. */
export function reminderIcs() {
  const d = OPEN_DATE_ISO.replace(/-/g, "");
  const next = "20280102";
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Relax Baitullah//A Letter to My Future Self//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:letter-${d}-${Math.random().toString(36).slice(2)}@relaxbaitullah`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${d}`,
    `DTEND;VALUE=DATE:${next}`,
    "SUMMARY:Buka suratku untuk diriku di masa depan",
    "DESCRIPTION:Hari ini waktunya membaca surat yang kamu tulis untuk dirimu sendiri.",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return new Blob([lines.join("\r\n")], { type: "text/calendar" });
}
