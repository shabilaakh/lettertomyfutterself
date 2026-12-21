import { CARD_COPY } from "./config";

/**
 * Renders the 1080 × 1920 keepsake card on a canvas, entirely in the browser.
 * The letter is never passed in here: the card cannot contain it.
 */

export const CARD_W = 1080;
export const CARD_H = 1920;

const C = {
  deepPurple: "#4D3E75",
  royalPurple: "#5B4C84",
  ungTinta: "#34225E",
  lavender: "#867AA2",
  gold: "#CEB498",
  lightChampagne: "#F5DBB7",
  ivory: "#F6F2EE",
  white: "#FFFFFF",
};

/** Recolours the official single-colour brandmark to another official palette colour. */
function tint(img: HTMLImageElement, color: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const x = c.getContext("2d")!;
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = "source-in";
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  return c;
}

export type CardFonts = { serif: string; sans: string };

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  // Center-aligned letter-spaced text (canvas letterSpacing is not on all Safari versions).
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let cx = x - total / 2;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = "left";
  chars.forEach((ch, i) => {
    ctx.fillText(ch, cx, y);
    cx += widths[i] + spacing;
  });
  ctx.textAlign = prevAlign;
}

export async function ensureFonts(fonts: CardFonts) {
  if (typeof document === "undefined" || !document.fonts) return;
  await Promise.all([
    document.fonts.load(`italic 400 60px ${fonts.serif}`),
    document.fonts.load(`italic 500 60px ${fonts.serif}`),
    document.fonts.load(`400 30px ${fonts.sans}`),
    document.fonts.load(`700 30px ${fonts.sans}`),
  ]).catch(() => undefined);
}

export async function renderCard(canvas: HTMLCanvasElement, fonts: CardFonts, signature?: string) {
  await ensureFonts(fonts);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const cx = CARD_W / 2;

  // Background: Deep Royal Purple with a soft Royal Purple glow (60% purple).
  ctx.fillStyle = C.deepPurple;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  const glow = ctx.createRadialGradient(cx, 760, 60, cx, 760, 1100);
  glow.addColorStop(0, "rgba(103,82,160,0.55)");
  glow.addColorStop(1, "rgba(77,62,117,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Official brandmark as a large, quiet watermark.
  const markWhite = await loadImage("/brand/mark.png");
  const markGold = tint(markWhite, C.gold);
  ctx.globalAlpha = 0.04;
  const wm = 1240;
  ctx.drawImage(markWhite, cx - wm / 2, CARD_H - wm * 0.86, wm, wm * (markWhite.height / markWhite.width));
  ctx.globalAlpha = 1;

  // Hairline gold frame (10% gold, decorative only).
  ctx.strokeStyle = "rgba(206,180,152,0.55)";
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, CARD_W - 112, CARD_H - 112);

  // Brandmark (gold) at the top.
  const markW = 150;
  ctx.drawImage(markGold, cx - markW / 2, 250, markW, markW * (markGold.height / markGold.width));

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Eyebrow
  ctx.fillStyle = C.gold;
  ctx.font = `700 30px ${fonts.sans}`;
  spaced(ctx, CARD_COPY.eyebrow, cx, 530, 7);

  // Date
  ctx.fillStyle = C.white;
  ctx.font = `italic 400 96px ${fonts.serif}`;
  ctx.fillText(CARD_COPY.date, cx, 655);

  // Divider with a small diamond
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 140, 730);
  ctx.lineTo(cx - 18, 730);
  ctx.moveTo(cx + 18, 730);
  ctx.lineTo(cx + 140, 730);
  ctx.stroke();
  ctx.fillStyle = C.gold;
  ctx.beginPath();
  ctx.moveTo(cx, 720);
  ctx.lineTo(cx + 9, 730);
  ctx.lineTo(cx, 740);
  ctx.lineTo(cx - 9, 730);
  ctx.closePath();
  ctx.fill();

  // Verse
  ctx.fillStyle = C.ivory;
  ctx.font = `italic 400 62px ${fonts.serif}`;
  CARD_COPY.verse.forEach((line, i) => ctx.fillText(line, cx, 870 + i * 88));

  // Prayer
  ctx.fillStyle = C.lightChampagne;
  ctx.font = `italic 400 50px ${fonts.serif}`;
  CARD_COPY.prayer.forEach((line, i) => ctx.fillText(line, cx, 1180 + i * 70));

  // Reminder
  ctx.fillStyle = "rgba(246,242,238,0.82)";
  ctx.font = `400 34px ${fonts.sans}`;
  ctx.fillText(CARD_COPY.reminder, cx, 1370);

  // Optional initials / pseudonym chosen by the participant
  const sig = signature?.trim();
  if (sig) {
    ctx.fillStyle = C.gold;
    ctx.font = `italic 400 46px ${fonts.serif}`;
    ctx.fillText(`— ${sig}`, cx, 1442);
  }

  // Footer: brand name + descriptor
  ctx.fillStyle = "rgba(206,180,152,0.5)";
  ctx.fillRect(cx - 40, 1530, 80, 2);
  ctx.fillStyle = C.white;
  ctx.font = `700 30px ${fonts.sans}`;
  spaced(ctx, CARD_COPY.brand, cx, 1594, 9);
  ctx.fillStyle = C.gold;
  ctx.font = `italic 400 36px ${fonts.serif}`;
  ctx.fillText(CARD_COPY.descriptor, cx, 1650);
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed"))), "image/png");
  });
}
