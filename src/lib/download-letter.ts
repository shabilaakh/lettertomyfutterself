import { OPEN_DATE_LABEL } from "./config";

/** Saves files to the participant's own device. Nothing is uploaded. */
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
  return `Dear Future Me,\n\n${letter.trim()}\n\n— Written for ${OPEN_DATE_LABEL}\n`;
}

export function downloadLetter(letter: string) {
  downloadBlob(new Blob([letterAsText(letter)], { type: "text/plain;charset=utf-8" }), "letter-to-my-future-self.txt");
}

/** Copies the letter to the clipboard, with a fallback for in-app browsers. */
export async function copyLetter(letter: string): Promise<boolean> {
  const text = letterAsText(letter);
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}
