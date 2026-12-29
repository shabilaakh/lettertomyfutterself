import { DESCRIPTOR } from "./config";
import type { ThemeId } from "./engine";
import type { Dict } from "./i18n";
import { makeCanvas, texture } from "./texture";

/**
 * Tawakkul Edition cards, 1080 × 1920, drawn on the device: dark desk, ivory archive folder,
 * paper clip, binder clip and ink postmark. Inputs are the theme and the chosen language only:
 * the letter and free-text answers never reach this file.
 */
export type CardKind = "share" | "personal";

const CARD_W = 1080;
const CARD_H = 1920;

type CardFonts = { serif: string; sans: string; brand: string };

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
  const { c, ctx } = makeCanvas(img.naturalWidth, img.naturalHeight);
  ctx.drawImage(img, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

const C = {
  night: "#1B0F36",
  royalPurple: "#5B4C84",
  deepPurple: "#4D3E75",
  tinta: "#34225E",
  gold: "#CEB498",
  ivory: "#F6F2EE",
  folder: "#ECE6E1",
};

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[]) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function diamondOutline(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);
  const g = ctx.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(246,242,238,0.26)");
  g.addColorStop(1, "rgba(246,242,238,0)");
  ctx.strokeStyle = g;
  ctx.lineWidth = 2.4;
  roundRect(ctx, -size / 2, -size / 2, size, size, size * 0.23);
  ctx.stroke();
  ctx.restore();
}

function paperClip(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, angle: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  const g = ctx.createLinearGradient(0, 0, 22, 0);
  g.addColorStop(0, "#8E8A96");
  g.addColorStop(0.45, "#F4F2F6");
  g.addColorStop(1, "#77737F");
  ctx.shadowColor = "rgba(0,0,0,0.4)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 3;
  ctx.strokeStyle = g;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.stroke(new Path2D("M15 22V62a5 5 0 0 1-10 0V12a8 8 0 0 1 16 0v52a10 10 0 0 1-20 0V24"));
  ctx.restore();
}

function binderClip(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 4;
  ctx.strokeStyle = "#C9C5CF";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(4, 8);
  ctx.lineTo(22, 22);
  ctx.lineTo(4, 36);
  ctx.stroke();
  ctx.fillStyle = "#2A2040";
  roundRect(ctx, 22, 6, 38, 32, 4);
  ctx.fill();
  ctx.shadowColor = "transparent";
  const g = ctx.createLinearGradient(0, 6, 0, 38);
  g.addColorStop(0, "rgba(246,242,238,0.3)");
  g.addColorStop(0.5, "rgba(246,242,238,0)");
  g.addColorStop(1, "rgba(0,0,0,0.25)");
  ctx.fillStyle = g;
  roundRect(ctx, 22, 6, 38, 32, 4);
  ctx.fill();
  ctx.restore();
}

function postmark(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, fonts: CardFonts) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.2);
  ctx.strokeStyle = "rgba(52,34,94,0.55)";
  ctx.fillStyle = "rgba(52,34,94,0.6)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
  ctx.stroke();
  const text = "RELAX BAITULLAH · LETTER ARCHIVE · ";
  ctx.font = `700 ${Math.round(r * 0.17)}px ${fonts.sans}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const chars = [...text];
  chars.forEach((ch, i) => {
    ctx.save();
    ctx.rotate((i / chars.length) * Math.PI * 2);
    ctx.fillText(ch, 0, -r * 0.84);
    ctx.restore();
  });
  ctx.font = `700 ${Math.round(r * 0.17)}px ${fonts.sans}`;
  ctx.fillText("OPEN ON", 0, -r * 0.14);
  ctx.fillText("01 · 01 · 2028", 0, r * 0.16);
  // cancellation waves
  ctx.lineWidth = 2.2;
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    const yy = -r * 0.4 + k * r * 0.26;
    ctx.moveTo(r * 1.1, yy);
    for (let t = 0; t <= 1; t += 0.05) ctx.lineTo(r * 1.1 + t * r * 1.8, yy + Math.sin(t * Math.PI * 4) * 7);
    ctx.stroke();
  }
  ctx.restore();
}

async function ensureFonts(fonts: CardFonts) {
  if (typeof document === "undefined" || !document.fonts) return;
  await Promise.all([
    document.fonts.load(`italic 400 60px ${fonts.serif}`),
    document.fonts.load(`400 60px ${fonts.serif}`),
    document.fonts.load(`400 30px ${fonts.sans}`),
    document.fonts.load(`700 30px ${fonts.sans}`),
    document.fonts.load(`400 30px ${fonts.brand}`),
  ]).catch(() => undefined);
}

function readFonts(): CardFonts {
  const s = getComputedStyle(document.documentElement);
  return {
    serif: s.getPropertyValue("--font-newsreader").trim() || "Georgia, serif",
    sans: s.getPropertyValue("--font-hanken").trim() || "Arial, sans-serif",
    brand: s.getPropertyValue("--font-marcellus").trim() || "Georgia, serif",
  };
}

type Block = { font: (size: number) => string; size: number; lh: number; text: string; color: string; gap: number };

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return [...lines, line];
}

/** Sets blocks centred in a box, shrinking all of them together until they fit. */
function setBlocks(ctx: CanvasRenderingContext2D, blocks: Block[], cx: number, top: number, width: number, height: number) {
  for (let k = 1; k > 0.5; k -= 0.03) {
    const set = blocks.map((b) => {
      ctx.font = b.font(Math.round(b.size * k));
      return { b, lines: wrap(ctx, b.text, width), lh: b.size * k * b.lh };
    });
    const total = set.reduce((h, s, i) => h + s.lines.length * s.lh + (i ? s.b.gap * k : 0), 0);
    if (total > height) continue;
    let y = top + (height - total) / 2;
    set.forEach((s, i) => {
      if (i) y += s.b.gap * k;
      ctx.font = s.b.font(Math.round(s.b.size * k));
      ctx.fillStyle = s.b.color;
      for (const l of s.lines) {
        ctx.fillText(l, cx, y + s.lh * 0.76);
        y += s.lh;
      }
      if (i === 0) {
        ctx.fillStyle = C.gold;
        ctx.fillRect(cx - 60, y + (blocks[1].gap * k) / 2 - 2, 120, 4);
      }
    });
    return;
  }
  throw new Error("Card text does not fit");
}

export async function generateCard(kind: CardKind, theme: ThemeId, t: Dict): Promise<Blob> {
  const fonts = readFonts();
  await ensureFonts(fonts);
  const { c: canvas, ctx } = makeCanvas(CARD_W, CARD_H);
  const mark = await loadImage("/brand/mark.png");
  const markIvory = tint(mark, C.ivory);
  const copy = t.themes[theme];

  // 1. Desk
  ctx.fillStyle = C.night;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  const glow = ctx.createRadialGradient(140, 120, 0, 140, 120, 760);
  glow.addColorStop(0, "rgba(91,76,132,0.55)");
  glow.addColorStop(1, "rgba(91,76,132,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  diamondOutline(ctx, 980, 1150, 620);
  diamondOutline(ctx, 1150, 1330, 620);
  texture(ctx, "speckle", 13, 0.06, [0, 0, CARD_W, CARD_H], { scale: 1.6 });

  // 2. Meta row
  const L = 96;
  const R = CARD_W - 96;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "rgba(246,242,238,0.85)";
  ctx.font = `600 40px ${fonts.sans}`;
  ctx.textAlign = "left";
  ctx.fillText("2026", L, 170);
  ctx.textAlign = "right";
  ctx.font = `600 58px ${fonts.sans}`;
  ctx.fillText("01", R, 176);
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(246,242,238,0.72)";
  ctx.font = `500 26px ${fonts.sans}`;
  ctx.fillText("RELAX BAITULLAH", 300, 148);
  ctx.fillText("A LETTER ARCHIVE", 300, 180);

  // 3. Heading: muted lead, bright second line, both sized to the longer one
  ctx.letterSpacing = "-3px";
  let hs = 112;
  const setHead = () => (ctx.font = `600 ${hs}px ${fonts.sans}`);
  for (setHead(); hs > 60 && Math.max(ctx.measureText(t.landing.lead).width, ctx.measureText(t.landing.rest).width) > R - L; hs -= 2) setHead();
  setHead();
  const fade = ctx.createLinearGradient(L, 0, L + 700, 0);
  fade.addColorStop(0, "rgba(246,242,238,0.34)");
  fade.addColorStop(1, "rgba(246,242,238,0.62)");
  ctx.fillStyle = fade;
  ctx.fillText(t.landing.lead, L, 496 - hs * 1.04);
  ctx.fillStyle = C.ivory;
  ctx.fillText(t.landing.rest, L, 496);
  ctx.letterSpacing = "0px";

  // 4. Folder
  const fx = L;
  const fy = 600;
  const fw = R - L;
  const fh = kind === "share" ? 930 : 970;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.75)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 34;
  ctx.fillStyle = C.folder;
  roundRect(ctx, fx, fy - 56, fw * 0.42, 90, [28, 28, 0, 0]);
  ctx.fill();
  roundRect(ctx, fx, fy, fw, fh, [0, 36, 36, 36]);
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, fx, fy, fw, fh, [0, 36, 36, 36]);
  ctx.rect(fx, fy - 56, fw * 0.42, 90);
  ctx.clip();
  texture(ctx, "paper", 9, 0.45, [fx, fy - 56, fw, fh + 56]);
  ctx.fillStyle = "rgba(52,34,94,0.08)";
  for (let gy = fy + 24; gy < fy + fh; gy += 28) for (let gx = fx + 24; gx < fx + fw; gx += 28) ctx.fillRect(gx, gy, 2, 2);
  ctx.restore();

  // Folder labels
  ctx.fillStyle = "rgba(52,34,94,0.75)";
  ctx.font = `700 24px ${fonts.sans}`;
  ctx.letterSpacing = "4px";
  ctx.textAlign = "left";
  ctx.fillText(kind === "share" ? "[ 01 ]" : "[ 02 ]", fx + 48, fy + 70);
  ctx.textAlign = "right";
  ctx.fillText(t.landing.file.toUpperCase(), fx + fw - 48, fy + 70);
  ctx.letterSpacing = "0px";

  // Content, centered in the folder
  const cx = fx + fw / 2;
  ctx.textAlign = "center";
  const sans = (w: number) => (s: number) => `${w} ${s}px ${fonts.sans}`;
  const italic = (s: number) => `italic 400 ${s}px ${fonts.serif}`;
  const title: Block = { font: sans(600), size: kind === "share" ? 66 : 62, lh: 1.12, text: copy.title, color: C.tinta, gap: 0 };
  setBlocks(
    ctx,
    kind === "share"
      ? [title, { font: italic, size: 60, lh: 1.32, text: copy.card, color: C.deepPurple, gap: 96 }]
      : [
          title,
          { font: sans(400), size: 34, lh: 1.42, text: copy.body, color: C.royalPurple, gap: 80 },
          { font: sans(700), size: 26, lh: 1.3, text: t.card.step.toUpperCase(), color: C.tinta, gap: 44 },
          { font: italic, size: 42, lh: 1.3, text: copy.action, color: C.deepPurple, gap: 14 },
        ],
    cx, fy + 150, fw - 184, fh - 350,
  );

  // Date, right of the postmark
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(52,34,94,0.75)";
  ctx.font = `500 25px ${fonts.sans}`;
  ctx.fillText(t.card.opened, fx + fw - 48, fy + fh - 84);
  ctx.fillStyle = C.tinta;
  ctx.font = `600 34px ${fonts.sans}`;
  ctx.fillText(t.card.date, fx + fw - 48, fy + fh - 44);

  postmark(ctx, fx + 150, fy + fh - 66, 92, fonts);
  paperClip(ctx, fx + fw * 0.5, fy - 46, 2.3, 0.07);
  binderClip(ctx, fx + fw - 64, fy + 420, 2.4);

  // 5. Brand attribution
  const by = 1700;
  ctx.drawImage(markIvory, L, by - 62, 72, 72 * (mark.height / mark.width));
  ctx.textAlign = "left";
  ctx.fillStyle = C.ivory;
  ctx.font = `400 34px ${fonts.brand}`;
  ctx.letterSpacing = "6px";
  ctx.fillText("RELAX BAITULLAH", L + 96, by - 18);
  ctx.letterSpacing = "0px";
  ctx.fillStyle = "rgba(246,242,238,0.85)";
  ctx.font = `italic 400 32px ${fonts.serif}`;
  ctx.fillText(DESCRIPTOR, L + 96, by + 26);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed"))), "image/png"));
}
