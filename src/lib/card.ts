import type { CardContent } from "./cardContent";
import type { Template } from "./session";
import { makeCanvas, texture } from "./texture";

/**
 * Three card designs, 1080 × 1920, drawn on the device. All text stays between SAFE.top and
 * SAFE.bottom, clear of what Stories puts on top. Body text never goes below 36 px and small
 * text never below 28 px. Letters and free text never reach this file.
 */
export type CardKind = CardContent["kind"];

const W = 1080;
const H = 1920;
const SAFE = { top: 250, bottom: 1580 };
const C = { night: "#1B0F36", ink: "#34225E", purple: "#4D3E75", soft: "#6D5F92", gold: "#CEB498", ivory: "#F6F2EE" };

type Ctx = CanvasRenderingContext2D;
type Fonts = { serif: string; sans: string };
type Block = { text: string; font: (size: number) => string; size: number; min: number; lh: number; color: string; gap?: number; rule?: string };
type Box = { x: number; w: number; y: number; h: number; align: "left" | "center"; anchor: "top" | "middle" | "bottom" };

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function tint(img: HTMLImageElement, color: string) {
  const { c, ctx } = makeCanvas(img.naturalWidth, img.naturalHeight);
  ctx.drawImage(img, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

async function readFonts(): Promise<Fonts> {
  const s = getComputedStyle(document.documentElement);
  const get = (name: string, fallback: string) => s.getPropertyValue(name).trim() || fallback;
  const f = { serif: get("--font-newsreader", "Georgia, serif"), sans: get("--font-hanken", "Arial, sans-serif") };
  await Promise.all([`400 60px ${f.serif}`, `italic 400 60px ${f.serif}`, `400 30px ${f.sans}`, `600 30px ${f.sans}`].map((x) => document.fonts.load(x))).catch(() => undefined);
  return f;
}

function wrap(ctx: Ctx, text: string, width: number) {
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

/** Same number of lines, but evenly long: no single word left alone on the last line. */
function balance(ctx: Ctx, text: string, width: number) {
  const best = wrap(ctx, text, width);
  for (let w = width - 12; w > width * 0.5; w -= 12) {
    const next = wrap(ctx, text, w);
    if (next.length > best.length || next.some((l) => ctx.measureText(l).width > w)) break;
    best.splice(0, best.length, ...next);
  }
  return best;
}

/** Sets text blocks in a box, shrinking them together if a text runs long, but never below each block's minimum. */
function set(ctx: Ctx, blocks: Block[], b: Box) {
  for (let k = 1; ; k -= 0.02) {
    const rows = blocks.map((t) => {
      const size = Math.max(t.min, t.size * k);
      ctx.font = t.font(size);
      const lines = balance(ctx, t.text, b.w);
      return { t, size, lines, lh: size * t.lh, gap: (t.gap ?? 0) * k, wide: lines.some((l) => ctx.measureText(l).width > b.w + 1) };
    });
    const total = rows.reduce((n, r) => n + r.gap + r.lines.length * r.lh, 0);
    const fits = total <= b.h && !rows.some((r) => r.wide);
    if (!fits && k > 0.6) continue;
    // The QA script fails on this message, so a text that cannot fit is never missed.
    if (!fits) console.error("card text does not fit");
    let y = b.anchor === "top" ? b.y : b.anchor === "middle" ? b.y - total / 2 : b.y - total;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = b.align;
    const x = b.align === "center" ? b.x + b.w / 2 : b.x;
    for (const r of rows) {
      if (r.t.rule) {
        ctx.fillStyle = r.t.rule;
        ctx.fillRect(b.align === "center" ? x - 32 : x, y + r.gap / 2 - 1, 64, 2);
      }
      y += r.gap;
      ctx.font = r.t.font(r.size);
      ctx.fillStyle = r.t.color;
      for (const l of r.lines) {
        ctx.fillText(l, x, y + r.lh / 2 + r.size * 0.32);
        y += r.lh;
      }
    }
    return;
  }
}

function glow(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, color: string) {
  ctx.fillStyle = C.night;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(27,15,54,0)");
  ctx.fillStyle = g;
  ctx.fillRect(-W, (-H * rx) / ry, W * 2, (H * 2 * rx) / ry);
  ctx.restore();
  texture(ctx, "speckle", 13, 0.04, [0, 0, W, H], { scale: 1.6 });
}

/** "Find the link in the bio" with the Instagram icon used on the site. `x` is the left edge, or null to centre. */
function bioLine(ctx: Ctx, text: string, handle: string, x: number | null, cy: number, font: string, strong: string, color: string, main: string) {
  const icon = 32;
  const gap = 12;
  ctx.font = font;
  const a = ctx.measureText(text).width;
  ctx.font = strong;
  const b = ctx.measureText(handle).width;
  let at = x ?? (W - (a + gap + icon + gap + b)) / 2;
  ctx.textAlign = "left";
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.fillText(text, at, cy + 9);
  at += a + gap;
  ctx.strokeStyle = main;
  ctx.fillStyle = main;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(at + 2, cy - icon / 2 + 2, icon - 4, icon - 4, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(at + icon / 2, cy, 6.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(at + icon - 8.6, cy - 7.4, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = strong;
  ctx.fillText(handle, at + icon + gap, cy + 9);
}

function envelope(ctx: Ctx, cy: number, scale: number, text: string, motif: HTMLImageElement, f: Fonts) {
  const w = 640;
  const h = 420;
  ctx.save();
  ctx.translate(W / 2, cy);
  ctx.rotate(-0.07);
  ctx.scale(scale, scale);
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.6)";
  ctx.shadowBlur = 80;
  ctx.shadowOffsetY = 50;
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  g.addColorStop(0, "#F8F4EF");
  g.addColorStop(1, "#E6DED8");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 8);
  ctx.fill();
  ctx.restore();
  // Stamp with perforated edge
  const [sx, sy, sw, sh] = [w / 2 - 154, -h / 2 + 40, 112, 138];
  ctx.fillStyle = C.purple;
  ctx.fillRect(sx, sy, sw, sh);
  ctx.fillStyle = "#EFE9E4";
  const hole = (x: number, y: number) => {
    ctx.beginPath();
    ctx.arc(x, y, 3.6, 0, Math.PI * 2);
    ctx.fill();
  };
  for (let i = 0; i <= 8; i++) [sy, sy + sh].forEach((y) => hole(sx + (i * sw) / 8, y));
  for (let i = 0; i <= 10; i++) [sx, sx + sw].forEach((x) => hole(x, sy + (i * sh) / 10));
  ctx.drawImage(motif, sx + 19, sy + 34, 74, 74 * (motif.height / motif.width));
  // Postmark
  const [px, py] = [sx - 34, sy + 96];
  ctx.strokeStyle = "rgba(52,34,94,.5)";
  [[60, 2], [47, 1.2]].forEach(([r, l]) => {
    ctx.lineWidth = l;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.fillStyle = "rgba(52,34,94,.62)";
  ctx.textAlign = "center";
  ctx.font = `600 15px ${f.sans}`;
  ctx.fillText("1 JAN", px, py - 4);
  ctx.font = `600 18px ${f.sans}`;
  ctx.fillText("2028", px, py + 18);
  // Written as handwriting would sit, on two lines when the name is long
  set(ctx, [{ text, font: (z) => `italic 400 ${z}px ${f.serif}`, size: 58, min: 28 / scale, lh: 1.2, color: C.ink }], { x: -w / 2 + 60, w: w - 120, y: h / 2 - 44, h: 170, align: "left", anchor: "bottom" });
  ctx.restore();
}

export async function generateCard(card: CardContent, template: Template): Promise<Blob> {
  const [f, campaign, brand, motif] = await Promise.all([readFonts(), loadImage("/brand/before-the-journey.png"), loadImage("/brand/relax-white.png"), loadImage("/brand/calligraphy.png")]);
  const { c: canvas, ctx } = makeCanvas(W, H);
  ctx.imageSmoothingQuality = "high";
  const serif = (s: number) => `400 ${s}px ${f.serif}`;
  const italic = (s: number) => `italic 400 ${s}px ${f.serif}`;
  const sans = (s: number) => `400 ${s}px ${f.sans}`;
  const bold = (s: number) => `600 ${s}px ${f.sans}`;
  const dark = template !== "kertas";
  const left = template === "hening";
  const main = dark ? C.ivory : C.ink;
  const soft = dark ? "rgba(246,242,238,.82)" : "rgba(52,34,94,.84)";
  const accent = dark ? C.gold : C.soft;
  const column = left ? ({ x: 120, w: 840, align: "left" } as const) : ({ x: 130, w: 820, align: "center" } as const);

  const greeting: Block = { text: card.kind === "share" ? card.note : card.dear, font: italic, size: 42, min: 36, lh: 1.3, color: accent };
  const blocks: Block[] =
    card.kind === "share"
      ? [
          ...card.lines.map((text, i): Block => (i ? { text, font: serif, size: 44, min: 36, lh: 1.42, color: soft, gap: 40 } : { text, font: serif, size: left ? 66 : 60, min: 40, lh: 1.3, color: main, gap: 40 })),
          { text: card.sign, font: italic, size: 38, min: 28, lh: 1.35, color: accent, gap: 52 },
        ]
      : [
          { text: card.title, font: serif, size: left ? 72 : 62, min: 44, lh: 1.14, color: main, gap: 26 },
          { text: card.body, font: sans, size: 36, min: 36, lh: 1.48, color: soft, gap: 30 },
          ...(card.keep ? [{ text: card.keep, font: italic, size: 38, min: 36, lh: 1.38, color: main, gap: 30 }] : []),
          { text: card.step, font: bold, size: 30, min: 28, lh: 1.4, color: dark ? C.gold : C.ink, gap: 76, rule: dark ? undefined : C.gold },
          { text: card.action, font: italic, size: 40, min: 36, lh: 1.38, color: main, gap: 10 },
        ];

  /** Where the main text must end, above the footer. */
  const top = card.kind === "share" ? 1270 : 1400;
  /** Invitation (share) or campaign name (personal), then both logos. */
  const footer = () => {
    const rows: Block[] =
      card.kind === "share"
        ? [
            { text: card.ask, font: italic, size: 36, min: 36, lh: 1.35, color: main },
            { text: card.write, font: bold, size: 31, min: 28, lh: 1.4, color: main, gap: 12 },
          ]
        : [{ text: card.campaign, font: italic, size: 29, min: 28, lh: 1.3, color: accent }];
    const share = card.kind === "share";
    set(ctx, rows, { ...column, y: share ? 1438 : 1484, h: 140, anchor: "bottom" });
    if (share) bioLine(ctx, card.bio, `${card.handle}.`, left ? 120 : null, 1460, sans(29), bold(29), soft, main);
    const y = SAFE.bottom - 36;
    const x = left ? 120 : W / 2 - 182;
    [campaign, brand].forEach((img, i) => {
      const h = 150 * (img.height / img.width);
      ctx.drawImage(dark ? img : tint(img, C.purple), x + i * 206, y - h / 2, 150, h);
    });
  };

  if (template === "hening") {
    glow(ctx, 920, 150, 1100, 1000, "#3A2A63");
    ctx.globalAlpha = 0.07;
    ctx.drawImage(motif, 200, -190, 1500, 1500 * (motif.height / motif.width));
    ctx.globalAlpha = 1;
    set(ctx, [greeting, ...blocks], { ...column, y: top, h: top - SAFE.top, anchor: "bottom" });
  }

  if (template === "kertas") {
    ctx.fillStyle = C.ivory;
    ctx.fillRect(0, 0, W, H);
    texture(ctx, "paper", 9, 0.12, [0, 0, W, H]);
    ctx.strokeStyle = "#B0926D";
    ctx.lineWidth = 2.6;
    for (const a of [0, Math.PI / 4]) {
      ctx.save();
      ctx.translate(W / 2, 282);
      ctx.rotate(a);
      ctx.strokeRect(-19, -19, 38, 38);
      ctx.restore();
    }
    set(ctx, [greeting, ...blocks], { ...column, y: (350 + top) / 2, h: top - 350, anchor: "middle" });
  }

  if (template === "amplop") {
    // The greeting is written on the envelope instead of above the text.
    const share = card.kind === "share";
    const [cy, scale, y] = share ? [480, 0.92, 730] : [404, 0.62, 566];
    glow(ctx, W / 2, cy + 60, 900, 700, "#43326F");
    envelope(ctx, cy, scale, greeting.text, motif, f);
    set(ctx, blocks.map((b, i) => (i ? b : { ...b, gap: 0 })), { ...column, y: share ? (y + top) / 2 : y, h: top - y, anchor: share ? "middle" : "top" });
  }
  footer();

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed"))), "image/png"));
}
