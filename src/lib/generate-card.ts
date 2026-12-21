import { CARD_COPY } from "./config";

/**
 * Renders the 1080 × 1920 keepsake card in the browser, styled as a postage stamp.
 * The letter is never an input here, so the card cannot contain it.
 */

export const CARD_W = 1080;
export const CARD_H = 1920;

const C = {
  deepPurple: "#4D3E75",
  royalPurple: "#5B4C84",
  tinta: "#34225E",
  lavender: "#867AA2",
  gold: "#CEB498",
  ivory: "#F6F2EE",
  paper: "#FCF8F3",
};

export type CardFonts = { serif: string; sans: string };

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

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

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let cx = x - total / 2;
  const prev = ctx.textAlign;
  ctx.textAlign = "left";
  chars.forEach((ch, i) => {
    ctx.fillText(ch, cx, y);
    cx += widths[i] + spacing;
  });
  ctx.textAlign = prev;
}

/** Subtle paper grain, drawn once as a small tile. */
function grain(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, alpha: number) {
  const t = document.createElement("canvas");
  t.width = t.height = 160;
  const tx = t.getContext("2d")!;
  const d = tx.createImageData(160, 160);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random() * 255;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 255;
  }
  tx.putImageData(d, 0, 0);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = ctx.createPattern(t, "repeat")!;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

/** Circular postmark: two rings with text on the path. Decorative, Champagne Gold. */
function postmark(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, text: string, font: string, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 40, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const chars = [...text];
  const step = (Math.PI * 2) / chars.length;
  chars.forEach((ch, i) => {
    const a = -Math.PI / 2 + i * step;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * (r - 20), cy + Math.sin(a) * (r - 20));
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
  ctx.restore();
}

export async function ensureFonts(fonts: CardFonts) {
  if (typeof document === "undefined" || !document.fonts) return;
  await Promise.all([
    document.fonts.load(`italic 400 60px ${fonts.serif}`),
    document.fonts.load(`400 60px ${fonts.serif}`),
    document.fonts.load(`400 30px ${fonts.sans}`),
    document.fonts.load(`700 30px ${fonts.sans}`),
  ]).catch(() => undefined);
}

export async function renderCard(canvas: HTMLCanvasElement, fonts: CardFonts) {
  await ensureFonts(fonts);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const cx = CARD_W / 2;
  const mark = await loadImage("/brand/mark.png");
  const markGold = tint(mark, C.gold);
  const markPurple = tint(mark, C.deepPurple);

  // 1. Deep Royal Purple ground with a soft glow.
  ctx.fillStyle = C.deepPurple;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  const glow = ctx.createRadialGradient(cx, 700, 80, cx, 700, 1200);
  glow.addColorStop(0, "rgba(103,82,160,0.45)");
  glow.addColorStop(1, "rgba(77,62,117,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  grain(ctx, 0, 0, CARD_W, CARD_H, 0.05);

  // 2. The stamp: ivory paper with perforated edges.
  const sx = 96, sy = 210, sw = CARD_W - 192, sh = 1500;
  const dy = sy - 150; // content offset inside the stamp
  const holeR = 15, gap = 46;
  ctx.save();
  ctx.beginPath();
  ctx.rect(sx, sy, sw, sh);
  ctx.fillStyle = C.paper;
  ctx.fill();
  ctx.restore();
  grain(ctx, sx, sy, sw, sh, 0.06);
  ctx.save();
  ctx.fillStyle = C.deepPurple;
  for (let x = sx; x <= sx + sw + 0.1; x += sw / Math.round(sw / gap)) {
    ctx.beginPath(); ctx.arc(x, sy, holeR, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, sy + sh, holeR, 0, Math.PI * 2); ctx.fill();
  }
  for (let y = sy; y <= sy + sh + 0.1; y += sh / Math.round(sh / gap)) {
    ctx.beginPath(); ctx.arc(sx, y, holeR, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sx + sw, y, holeR, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Inner hairline frame
  const ix = sx + 48, iy = sy + 48, iw = sw - 96, ih = sh - 96;
  ctx.strokeStyle = "rgba(77,62,117,0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(ix, iy, iw, ih);

  // Quiet brandmark watermark inside the stamp
  ctx.save();
  ctx.globalAlpha = 0.05;
  const wm = 760;
  ctx.drawImage(markPurple, cx - wm / 2, iy + ih - wm * 0.92, wm, wm * (mark.height / mark.width));
  ctx.restore();

  // Postmark (decorative gold) overlapping the top-right corner
  postmark(ctx, sx + sw - 104, sy + 112, 92, "  A LETTER TO MY FUTURE SELF  ·  2028  ·", `700 16px ${fonts.sans}`, "rgba(206,180,152,0.95)");
  ctx.drawImage(markGold, sx + sw - 104 - 26, sy + 112 - 26, 52, 52 * (mark.height / mark.width));

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // 3. Copy (Newsreader for statements, Hanken Grotesk for support)
  ctx.fillStyle = C.deepPurple;
  ctx.font = `700 28px ${fonts.sans}`;
  spaced(ctx, CARD_COPY.eyebrow, cx, 440 + dy, 7);

  ctx.fillStyle = C.tinta;
  ctx.font = `italic 400 100px ${fonts.serif}`;
  ctx.fillText(CARD_COPY.date, cx, 568 + dy);

  // Divider with a small diamond (gold accent)
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 150, 648 + dy); ctx.lineTo(cx - 18, 648 + dy);
  ctx.moveTo(cx + 18, 648 + dy); ctx.lineTo(cx + 150, 648 + dy);
  ctx.stroke();
  ctx.fillStyle = C.gold;
  ctx.beginPath();
  ctx.moveTo(cx, 638 + dy); ctx.lineTo(cx + 10, 648 + dy); ctx.lineTo(cx, 658 + dy); ctx.lineTo(cx - 10, 648 + dy);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = C.tinta;
  ctx.font = `italic 400 56px ${fonts.serif}`;
  CARD_COPY.verse.forEach((line, i) => ctx.fillText(line, cx, 784 + dy + i * 82));

  ctx.fillStyle = C.royalPurple;
  ctx.font = `italic 400 46px ${fonts.serif}`;
  CARD_COPY.prayer.forEach((line, i) => ctx.fillText(line, cx, 1066 + dy + i * 66));

  ctx.fillStyle = "rgba(52,34,94,0.72)";
  ctx.font = `400 32px ${fonts.sans}`;
  ctx.fillText(CARD_COPY.reminder, cx, 1250 + dy);

  // 4. Brand band at the foot of the stamp
  const by = iy + ih - 230;
  ctx.fillStyle = C.deepPurple;
  ctx.fillRect(ix, by, iw, 230);
  grain(ctx, ix, by, iw, 230, 0.05);
  // Wax-seal style roundel holding the gold mark
  ctx.fillStyle = C.royalPurple;
  ctx.beginPath(); ctx.arc(cx, by, 62, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.gold; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, by, 52, 0, Math.PI * 2); ctx.stroke();
  ctx.drawImage(markGold, cx - 34, by - 34, 68, 68 * (mark.height / mark.width));

  ctx.fillStyle = C.ivory;
  ctx.font = `700 30px ${fonts.sans}`;
  spaced(ctx, CARD_COPY.brand, cx, by + 126, 9);
  ctx.fillStyle = "rgba(246,242,238,0.82)";
  ctx.font = `italic 400 34px ${fonts.serif}`;
  ctx.fillText(CARD_COPY.descriptor, cx, by + 178);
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
  };
}

export async function generateCard(): Promise<Blob> {
  const canvas = document.createElement("canvas");
  await renderCard(canvas, readFonts());
  return canvasToBlob(canvas);
}
