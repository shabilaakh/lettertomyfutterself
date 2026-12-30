import type { PDFFont, PDFPage } from "pdf-lib";
import type { Dict } from "./i18n";

/**
 * Sets the letter on the official Relax letterhead (public/templates/letterhead.pdf, built from the
 * supplied Word file by docs/letterhead/build.py). Everything runs in the browser: the letter is never sent.
 */
const LEFT = 68;
const TOP = 146; // below the logo
const BOTTOM = 742; // above the purple wave
const SIZE = 11;
const LEADING = 17.6;
const GAP = 9;
const SCALE = 4;

type Line = { text: string; width: number };

async function load(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Missing ${url}`);
  return res.arrayBuffer();
}

/** Breaks at spaces; a single word wider than the page is broken between characters. */
function wrap(text: string, max: number, measure: (s: string) => number): Line[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/[ \t]+/)) {
    const next = line ? `${line} ${word}` : word;
    if (measure(next) <= max) {
      line = next;
      continue;
    }
    if (line) lines.push(line);
    line = "";
    for (const { segment } of new Intl.Segmenter().segment(word)) {
      if (line && measure(line + segment) > max) {
        lines.push(line);
        line = "";
      }
      line += segment;
    }
  }
  lines.push(line);
  return lines.map((l) => ({ text: l, width: measure(l) }));
}

export async function buildPdf(letter: string, t: Dict, lang: string): Promise<Blob> {
  const [{ PDFDocument, rgb }, { default: fontkit }, head, sansFile, serifFile] = await Promise.all([
    import("pdf-lib"), import("@pdf-lib/fontkit"),
    load("/templates/letterhead.pdf"), load("/templates/hanken.ttf"), load("/templates/newsreader-italic.ttf"),
  ]);
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(t.letter.title);
  doc.setLanguage(lang);
  const [background] = await doc.embedPdf(head);
  // Ligatures off: pdf-lib spaces them wrongly ("off .").
  const plainText = { features: { liga: false, dlig: false } };
  const sans = await doc.embedFont(sansFile, plainText);
  const serif = await doc.embedFont(serifFile, plainText);
  const known = new Set(sans.getCharacterSet());
  const { width: W, height: H } = background;
  const max = W - LEFT * 2;
  const ink = rgb(42 / 255, 34 / 255, 51 / 255);

  const pen = document.createElement("canvas").getContext("2d")!;
  const system = `${SIZE * SCALE}px system-ui, sans-serif`;

  let page: PDFPage;
  let y = 0;
  const addPage = () => {
    page = doc.addPage([W, H]);
    page.drawPage(background);
    y = TOP;
  };
  const room = (height: number) => {
    if (y + height > BOTTOM) addPage();
  };
  const print = (text: string, font: PDFFont, size: number, color: ReturnType<typeof rgb>) =>
    page.drawText(text, { x: LEFT, y: H - y - size, size, font, color });

  /** Emoji and scripts the brand font lacks (Arabic, for example) are drawn by the device's own fonts. */
  const drawAsImage = async (text: string, rtl: boolean) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(max * SCALE);
    canvas.height = Math.ceil(LEADING * SCALE);
    const ctx = canvas.getContext("2d")!;
    ctx.font = system;
    ctx.fillStyle = "#2a2233";
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.textAlign = "start";
    ctx.fillText(text, rtl ? canvas.width : 0, SIZE * SCALE);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
    if (!blob) throw new Error("Canvas failed");
    const image = await doc.embedPng(await blob.arrayBuffer());
    page.drawImage(image, { x: LEFT, y: H - y - LEADING, width: canvas.width / SCALE, height: canvas.height / SCALE });
  };

  addPage();
  for (const line of wrap(t.letter.title, max, (s) => serif.widthOfTextAtSize(s, 20))) {
    print(line.text, serif, 20, rgb(77 / 255, 62 / 255, 117 / 255));
    y += 26;
  }
  y += 14;

  const clean = letter.normalize("NFC").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f\ufeff]/g, "").replace(/\u00a0/g, " ").trim();
  for (const paragraph of clean.split(/\n{2,}/)) {
    for (const row of paragraph.split("\n")) {
      const plain = [...row].every((c) => c === "\t" || known.has(c.codePointAt(0)!));
      const rtl = /^[^\p{L}]*[\u0590-\u08ff\ufb1d-\ufefc]/u.test(row);
      pen.font = system;
      const lines = wrap(row, max, plain ? (s) => sans.widthOfTextAtSize(s, SIZE) : (s) => pen.measureText(s).width / SCALE);
      for (const line of lines) {
        room(LEADING);
        if (plain) print(line.text, sans, SIZE, ink);
        else await drawAsImage(line.text, rtl);
        y += LEADING;
      }
    }
    y += GAP;
  }
  return new Blob([new Uint8Array(await doc.save())], { type: "application/pdf" });
}
