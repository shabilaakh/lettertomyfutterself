import type { ThemeId } from "./engine";
import type { Dict } from "./i18n";
import type { Template } from "./session";
import { makeCanvas, texture } from "./texture";

/**
 * Four card designs, 1080 × 1920, drawn on the device. One focal point per card, the rest is
 * empty space; nothing important sits in the top or bottom 130 px, which Stories cover.
 * Inputs are the theme, the language and the name: letters and free text never reach this file.
 */
export type CardKind = "share" | "personal";

const W = 1080;
const H = 1920;
const C = { night: "#1B0F36", ink: "#34225E", purple: "#4D3E75", soft: "#6D5F92", gold: "#CEB498", bronze: "#8A6A35", ivory: "#F6F2EE", paper: "#EFE9E1" };

type Ctx = CanvasRenderingContext2D;
type Fonts = { serif: string; sans: string };
type Block = { text: string; font: (size: number) => string; size: number; lh: number; color: string; gap?: number; rule?: string };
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

/** Sets text blocks in a box, shrinking them together if a translation runs long. */
function set(ctx: Ctx, blocks: Block[], b: Box) {
  for (let k = 1; k >= 0.6; k -= 0.02) {
    const rows = blocks.map((t) => {
      ctx.font = t.font(t.size * k);
      return { t, lines: balance(ctx, t.text, b.w), lh: t.size * k * t.lh, gap: (t.gap ?? 0) * k };
    });
    const total = rows.reduce((n, r) => n + r.gap + r.lines.length * r.lh, 0);
    const wide = rows.some((r) => {
      ctx.font = r.t.font(r.t.size * k);
      return r.lines.some((l) => ctx.measureText(l).width > b.w + 1);
    });
    if ((total > b.h || wide) && k > 0.61) continue;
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
      ctx.font = r.t.font(r.t.size * k);
      ctx.fillStyle = r.t.color;
      for (const l of r.lines) {
        ctx.fillText(l, x, y + r.lh / 2 + r.t.size * k * 0.32);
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

function envelope(ctx: Ctx, cy: number, name: string, motif: HTMLImageElement, f: Fonts) {
  const w = 640;
  const h = 420;
  ctx.save();
  ctx.translate(W / 2, cy);
  ctx.rotate(-0.07);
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
  // Addressee, as handwriting would sit
  ctx.textAlign = "left";
  ctx.fillStyle = C.ink;
  let size = 62;
  for (ctx.font = `italic 400 ${size}px ${f.serif}`; ctx.measureText(name).width > w - 128 && size > 28; size -= 2) ctx.font = `italic 400 ${size}px ${f.serif}`;
  ctx.fillText(name, -w / 2 + 64, h / 2 - 82);
  ctx.restore();
}

export async function generateCard(kind: CardKind, theme: ThemeId, t: Dict, template: Template): Promise<Blob> {
  const copy = t.themes[theme];
  const share = kind === "share";
  const [f, campaign, brand, motif, silk, word, arabic] = await Promise.all([
    readFonts(),
    loadImage("/brand/before-the-journey.png"),
    loadImage("/brand/relax-white.png"),
    loadImage("/brand/calligraphy.png"),
    // The Arabic lettering is supplied as artwork, so it looks the same in every browser.
    ...(template === "kaligrafi" ? [loadImage("/cards/silk.jpg"), loadImage(`/cards/word-${theme}.png`), loadImage("/cards/campaign-ar.png")] : []),
  ]);
  const { c: canvas, ctx } = makeCanvas(W, H);
  ctx.imageSmoothingQuality = "high";
  const serif = (s: number) => `400 ${s}px ${f.serif}`;
  const italic = (s: number) => `italic 400 ${s}px ${f.serif}`;
  const sans = (s: number) => `400 ${s}px ${f.sans}`;
  const bold = (s: number) => `600 ${s}px ${f.sans}`;
  const logo = (img: HTMLImageElement, x: number, cy: number, w: number, color?: string) => {
    const h = w * (img.height / img.width);
    ctx.drawImage(color ? tint(img, color) : img, x, cy - h / 2, w, h);
  };
  const footer = (dark: boolean) => {
    ctx.textAlign = "center";
    ctx.font = italic(27);
    ctx.fillStyle = dark ? "rgba(246,242,238,.7)" : C.soft;
    ctx.fillText(t.card.campaign, W / 2, 1650);
    logo(campaign, W / 2 - 182, 1730, 150, dark ? undefined : C.purple);
    logo(brand, W / 2 + 32, 1730, 150, dark ? undefined : C.purple);
  };
  const details = (main: string, body: string, accent: string, k = 1, rule?: string): Block[] => [
    { text: copy.body, font: sans, size: 31 * k, lh: 1.6, color: body, gap: 30 },
    { text: t.card.step, font: bold, size: 27 * k, lh: 1.4, color: accent, gap: rule ? 110 : 60, rule },
    { text: copy.action, font: italic, size: 39 * k, lh: 1.42, color: main, gap: 12 },
  ];

  if (template === "hening") {
    glow(ctx, 920, 150, 1100, 1000, "#3A2A63");
    ctx.globalAlpha = 0.07;
    ctx.drawImage(motif, 200, -190, 1500, 1500 * (motif.height / motif.width));
    ctx.globalAlpha = 1;
    const dear: Block = { text: t.card.dear, font: italic, size: 40, lh: 1.3, color: C.gold };
    set(
      ctx,
      share
        ? [dear, { text: copy.card, font: serif, size: 74, lh: 1.24, color: C.ivory, gap: 40 }]
        : [dear, { text: copy.title, font: serif, size: 78, lh: 1.12, color: C.ivory, gap: 28 }, ...details(C.ivory, "rgba(246,242,238,.8)", C.gold)],
      { x: 120, w: 800, y: share ? 1450 : 1530, h: share ? 800 : 960, align: "left", anchor: "bottom" },
    );
    ctx.textAlign = "left";
    ctx.font = italic(27);
    ctx.fillStyle = "rgba(246,242,238,.7)";
    ctx.fillText(t.card.campaign, 120, 1650);
    logo(campaign, 120, 1730, 150);
    logo(brand, 326, 1730, 150);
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
    const dear: Block = { text: t.card.dear, font: italic, size: 38, lh: 1.3, color: C.soft };
    set(
      ctx,
      share
        ? [dear, { text: copy.card, font: serif, size: 58, lh: 1.4, color: C.ink, gap: 36 }]
        : [dear, { text: copy.title, font: serif, size: 64, lh: 1.16, color: C.ink, gap: 26 }, ...details(C.ink, "rgba(52,34,94,.84)", C.ink, 1, C.gold)],
      { x: 190, w: 700, y: 910, h: 1060, align: "center", anchor: "middle" },
    );
    footer(false);
  }

  if (template === "amplop") {
    glow(ctx, W / 2, 730, 900, 700, "#43326F");
    envelope(ctx, share ? 770 : 600, t.card.dear, motif, f);
    set(
      ctx,
      share
        ? [{ text: copy.card, font: serif, size: 50, lh: 1.42, color: C.ivory }]
        : [{ text: copy.title, font: serif, size: 58, lh: 1.15, color: C.ivory }, ...details(C.ivory, "rgba(246,242,238,.8)", C.gold, 0.96)],
      { x: 170, w: 740, y: share ? 1130 : 920, h: share ? 420 : 640, align: "center", anchor: "top" },
    );
    footer(true);
  }

  if (template === "kaligrafi" && silk && word && arabic) {
    ctx.drawImage(silk, 0, 0, W, H);
    const [w, h] = share ? [740, 1000] : [800, 1340];
    const x = (W - w) / 2;
    const y = (H - h) / 2;
    ctx.save();
    ctx.shadowColor = "rgba(10,4,24,.5)";
    ctx.shadowBlur = 70;
    ctx.shadowOffsetY = 26;
    ctx.fillStyle = C.paper;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    texture(ctx, "paper", 9, 0.1, [x, y, w, h]);
    const head = `${t.card.campaign}   /   ${t.card.dear.replace(/,$/, "")}`;
    set(ctx, [{ text: head, font: serif, size: 25, lh: 1.4, color: C.soft }], { x: x + 50, w: w - 100, y: y + 60, h: 36, align: "center", anchor: "top" });
    // One word per theme is the only focal point
    const fit = Math.min((share ? 450 : 400) / word.width, (share ? 390 : 330) / word.height);
    const mid = y + (share ? 375 : 325);
    ctx.drawImage(word, (W - word.width * fit) / 2, mid - (word.height * fit) / 2, word.width * fit, word.height * fit);
    if (share) {
      set(ctx, [{ text: copy.card, font: italic, size: 36, lh: 1.42, color: C.ink }], { x: x + 100, w: w - 200, y: y + 700, h: 165, align: "center", anchor: "middle" });
    } else {
      set(ctx, [{ text: copy.title, font: serif, size: 46, lh: 1.18, color: C.ink }, ...details(C.ink, "rgba(52,34,94,.84)", C.bronze, 0.9)], { x: x + 90, w: w - 180, y: y + 580, h: 570, align: "center", anchor: "top" });
    }
    const fy = y + h - 84;
    logo(campaign, x + 50, fy, 118, C.purple);
    logo(brand, x + w - 50 - 114, fy, 114, C.purple);
    ctx.drawImage(arabic, W / 2 - 145, fy - (145 * arabic.height) / arabic.width, 290, 290 * (arabic.height / arabic.width));
  }

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed"))), "image/png"));
}
