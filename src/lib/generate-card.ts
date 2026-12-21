import { CARD_COPY } from "./config";
import { makeCanvas, scratches, texture } from "./texture";

/**
 * Renders the 1080 × 1920 keepsake card in the browser, in the Before the Journey material
 * language: leather journal cover with binder rings, a taped page of lit paper, foil and
 * worn-ink lettering. The letter is never an input here, so the card cannot contain it.
 */

export const CARD_W = 1080;
export const CARD_H = 1920;

const C = {
  deepPurple: "#4D3E75",
  royalPurple: "#5B4C84",
  tinta: "#34225E",
  gold: "#CEB498",
  champagne: "#F5DBB7",
  ivory: "#F6F2EE",
  paper: "#FCF8F3",
};

export type CardFonts = { serif: string; sans: string; brand: string };

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Recolours the official single-colour brandmark to another official palette colour. */
export function tint(img: HTMLImageElement, color: string): HTMLCanvasElement {
  const { c, ctx } = makeCanvas(img.naturalWidth, img.naturalHeight);
  ctx.drawImage(img, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

function spacedWidth(ctx: CanvasRenderingContext2D, text: string, spacing: number) {
  return [...text].reduce((w, ch) => w + ctx.measureText(ch).width, 0) + spacing * ([...text].length - 1);
}

export function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  let cx = x - spacedWidth(ctx, text, spacing) / 2;
  const prev = ctx.textAlign;
  ctx.textAlign = "left";
  for (const ch of text) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + spacing;
  }
  ctx.textAlign = prev;
}

type Line = { text: string; y: number };

/**
 * Lettering drawn on its own layer, then worn with a speckle mask, as in Before the Journey.
 * `foil` uses the champagne gradient; otherwise a purple ink gradient.
 */
function lettering(
  target: CanvasRenderingContext2D,
  lines: Line[],
  font: string,
  cx: number,
  kind: "foil" | "ink",
  seed: number,
  wear = 0.35,
) {
  const { c, ctx } = makeCanvas(CARD_W, CARD_H);
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const top = Math.min(...lines.map((l) => l.y)) - 110;
  const bottom = Math.max(...lines.map((l) => l.y)) + 30;
  const g = ctx.createLinearGradient(cx - 420, top, cx + 420, bottom);
  if (kind === "foil") {
    g.addColorStop(0, C.champagne);
    g.addColorStop(0.32, "#FFF6E6");
    g.addColorStop(0.58, C.gold);
    g.addColorStop(0.78, C.champagne);
    g.addColorStop(1, "#FFF6E6");
  } else {
    g.addColorStop(0, C.deepPurple);
    g.addColorStop(1, C.tinta);
  }
  ctx.fillStyle = g;
  for (const l of lines) ctx.fillText(l.text, cx, l.y);
  ctx.globalCompositeOperation = "destination-out";
  texture(ctx, "speckle", seed, wear, [0, 0, CARD_W, CARD_H], { scale: 1.4 });
  ctx.globalCompositeOperation = "source-over";
  target.save();
  if (kind === "foil") {
    target.shadowColor = "rgba(20,10,44,0.55)";
    target.shadowOffsetY = 3;
  }
  target.drawImage(c, 0, 0);
  target.restore();
}

function rings(ctx: CanvasRenderingContext2D, ys: number[]) {
  for (const y of ys) {
    ctx.save();
    ctx.shadowColor = "rgba(20,10,44,0.55)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = "#1B0F36";
    ctx.beginPath();
    ctx.arc(94, y + 8, 12, 0, Math.PI * 2);
    ctx.fill();
    const m = ctx.createLinearGradient(0, y - 16, 0, y + 20);
    m.addColorStop(0, "#8A6A35");
    m.addColorStop(0.3, "#FFF6E6");
    m.addColorStop(0.6, C.gold);
    m.addColorStop(1, "#7A5C30");
    ctx.fillStyle = m;
    ctx.beginPath();
    ctx.moveTo(8, y - 4);
    ctx.quadraticCurveTo(52, y - 18, 94, y - 2);
    ctx.lineTo(94, y + 10);
    ctx.quadraticCurveTo(52, y - 4, 8, y + 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function washiTape(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, angle: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  const jag = 7;
  ctx.moveTo(-w / 2 + jag, -h / 2);
  ctx.lineTo(w / 2 - jag, -h / 2);
  for (let i = 0; i <= 6; i++) ctx.lineTo(w / 2 - (i % 2 ? jag : 0), -h / 2 + (h * i) / 6);
  ctx.lineTo(-w / 2 + jag, h / 2);
  for (let i = 6; i >= 0; i--) ctx.lineTo(-w / 2 + (i % 2 ? jag : 0), -h / 2 + (h * i) / 6);
  ctx.closePath();
  ctx.fillStyle = "rgba(233,225,236,0.94)";
  ctx.shadowColor = "rgba(52,34,94,0.25)";
  ctx.shadowBlur = 6;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.clip();
  ctx.strokeStyle = "rgba(77,62,117,0.32)";
  ctx.lineWidth = 2;
  for (let gx = -w / 2; gx < w / 2; gx += 18) {
    ctx.beginPath();
    ctx.moveTo(gx, -h / 2);
    ctx.lineTo(gx, h / 2);
    ctx.stroke();
  }
  for (let gy = -h / 2; gy < h / 2; gy += 18) {
    ctx.beginPath();
    ctx.moveTo(-w / 2, gy);
    ctx.lineTo(w / 2, gy);
    ctx.stroke();
  }
  ctx.restore();
}

export async function ensureFonts(fonts: CardFonts) {
  if (typeof document === "undefined" || !document.fonts) return;
  await Promise.all([
    document.fonts.load(`italic 400 60px ${fonts.serif}`),
    document.fonts.load(`400 30px ${fonts.sans}`),
    document.fonts.load(`700 30px ${fonts.sans}`),
    document.fonts.load(`400 30px ${fonts.brand}`),
  ]).catch(() => undefined);
}

export async function renderCard(canvas: HTMLCanvasElement, fonts: CardFonts) {
  await ensureFonts(fonts);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const mark = await loadImage("/brand/mark.png");
  const markGold = tint(mark, C.gold);
  const spine = 70;
  const cx = spine + (CARD_W - spine) / 2;

  // 1. Leather cover
  const lg = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  lg.addColorStop(0, C.royalPurple);
  lg.addColorStop(0.45, C.deepPurple);
  lg.addColorStop(1, C.tinta);
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  texture(ctx, "leather", 7, 0.55, [0, 0, CARD_W, CARD_H], { scale: 2 });
  scratches(ctx, 11, CARD_W, CARD_H, "#F6F2EE", 160);

  // Spine and binder rings
  const sp = ctx.createLinearGradient(0, 0, spine, 0);
  sp.addColorStop(0, "#22143F");
  sp.addColorStop(0.55, C.deepPurple);
  sp.addColorStop(1, "#22143F");
  ctx.fillStyle = sp;
  ctx.fillRect(0, 0, spine, CARD_H);
  texture(ctx, "leather", 3, 0.4, [0, 0, spine, CARD_H], { scale: 2 });
  rings(ctx, [300, 420, 540, 1380, 1500, 1620]);

  // 2. Foil title on the cover
  lettering(ctx, [{ text: "A Letter to", y: 330 }, { text: "My Future Self", y: 430 }], `italic 400 104px ${fonts.serif}`, cx, "foil", 21, 0.3);

  // 3. Taped page of lit paper
  const pw = 820;
  const ph = 900;
  const py = 540;
  ctx.save();
  ctx.translate(cx, py + ph / 2);
  ctx.rotate(-0.022);
  ctx.shadowColor = "rgba(10,4,24,0.6)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 26;
  ctx.fillStyle = C.paper;
  ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
  ctx.shadowColor = "transparent";
  texture(ctx, "paper", 5, 0.5, [-pw / 2, -ph / 2, pw, ph]);
  ctx.strokeStyle = "rgba(77,62,117,0.08)";
  ctx.lineWidth = 2;
  for (let ly = -ph / 2 + 120; ly < ph / 2 - 40; ly += 68) {
    ctx.beginPath();
    ctx.moveTo(-pw / 2 + 60, ly);
    ctx.lineTo(pw / 2 - 60, ly);
    ctx.stroke();
  }
  ctx.restore();

  // Page content (upright; the slight page tilt reads as handmade)
  const top = py;
  // The foil cover title carries CARD_COPY.eyebrow, so the page opens with the date.
  ctx.fillStyle = C.deepPurple;
  ctx.font = `700 24px ${fonts.sans}`;
  ctx.textAlign = "center";
  spaced(ctx, "TO BE OPENED ON", cx, top + 120, 7);
  lettering(ctx, [{ text: CARD_COPY.date, y: top + 236 }], `italic 400 88px ${fonts.serif}`, cx, "ink", 31, 0.28);

  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 140, top + 300);
  ctx.lineTo(cx - 16, top + 300);
  ctx.moveTo(cx + 16, top + 300);
  ctx.lineTo(cx + 140, top + 300);
  ctx.stroke();
  ctx.fillStyle = C.gold;
  ctx.beginPath();
  ctx.moveTo(cx, top + 291);
  ctx.lineTo(cx + 9, top + 300);
  ctx.lineTo(cx, top + 309);
  ctx.lineTo(cx - 9, top + 300);
  ctx.closePath();
  ctx.fill();

  lettering(
    ctx,
    CARD_COPY.verse.map((t, i) => ({ text: t, y: top + 420 + i * 76 })),
    `italic 400 52px ${fonts.serif}`,
    cx,
    "ink",
    41,
    0.22,
  );
  ctx.textAlign = "center";
  ctx.fillStyle = C.royalPurple;
  ctx.font = `italic 400 44px ${fonts.serif}`;
  CARD_COPY.prayer.forEach((t, i) => ctx.fillText(t, cx, top + 690 + i * 62));
  ctx.fillStyle = "rgba(52,34,94,0.72)";
  ctx.font = `400 30px ${fonts.sans}`;
  ctx.fillText(CARD_COPY.reminder, cx, top + 836);

  washiTape(ctx, cx, py + 6, 230, 64, 0.04);

  // 4. Brand attribution, subtle, on the cover
  const by = 1560;
  ctx.drawImage(markGold, cx - 32, by - 70, 64, 64 * (mark.height / mark.width));
  ctx.fillStyle = C.ivory;
  ctx.font = `400 32px ${fonts.brand}`;
  spaced(ctx, CARD_COPY.brand, cx, by + 30, 6);
  ctx.fillStyle = "rgba(246,242,238,0.85)";
  ctx.font = `italic 400 32px ${fonts.serif}`;
  ctx.fillText(CARD_COPY.descriptor, cx, by + 82);
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed"))), "image/png");
  });
}

export function readFonts(): CardFonts {
  const s = getComputedStyle(document.documentElement);
  return {
    serif: s.getPropertyValue("--font-newsreader").trim() || "Georgia, serif",
    sans: s.getPropertyValue("--font-hanken").trim() || "Arial, sans-serif",
    brand: s.getPropertyValue("--font-marcellus").trim() || "Georgia, serif",
  };
}

export async function generateCard(look: "female" | "male" = "female"): Promise<Blob> {
  const canvas = document.createElement("canvas");
  if (look === "male") {
    const { renderArchiveCard } = await import("./generate-card-archive");
    await renderArchiveCard(canvas, readFonts());
  } else {
    await renderCard(canvas, readFonts());
  }
  return canvasToBlob(canvas);
}
