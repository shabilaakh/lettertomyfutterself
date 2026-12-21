import { bulldogClip, gradientFill, hairline, inkStamp, mark, metal, ring, screw, stampSheet, tape, withShadow } from "./objects";
import { drawLaid, finishText, fitText, label, type Laid } from "./text";
import { makeCanvas, scratches, texture } from "./texture";
import { C, STORY_H, STORY_W, type Painter, type StoryAssets, type StoryFonts, type TemplateId } from "./types";

/**
 * Four visual styles for the same words. Key content stays between y = 250 and y = 1580,
 * clear of Instagram's own controls at the top and bottom of a Story.
 */

const W = STORY_W;
const H = STORY_H;
const CX = W / 2;
const FULL = [0, 0, W, H] as const;

const longDate = (d: Date) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(d);

/** The brand name is always set in Marcellus, as the Brand Book requires. */
function attribution(ctx: CanvasRenderingContext2D, fonts: StoryFonts, assets: StoryAssets, y: number, color: string, markColor: string) {
  mark(ctx, assets.mark, markColor, CX, y, 62);
  label(ctx, "RELAX BAITULLAH", CX, y + 76, { font: `400 26px ${fonts.brand}`, color, spacing: 5, align: "center" });
}

/** Index of the longest word, set in italic as a typographic accent. Purely visual: no word is changed. */
function accentWord(text: string): number {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 3) return -1;
  const letters = words.map((w) => w.replace(/[^\p{L}]/gu, "").length);
  return letters.indexOf(Math.max(...letters));
}

const area = (laid: Laid, cx: number, y: number, w: number) => [cx - w / 2 - 20, y - 20, w + 40, laid.height + 60] as const;

/* 1. Perangko: perforated stamp taped to linen. */
const perangko: Painter = (ctx, { text, title, variant, date }, fonts, assets) => {
  const alt = variant % 2 === 1;
  const seed = 11 + variant;
  gradientFill(ctx, FULL, alt ? [[0, C.gold], [1, "#BFA284"]] : [[0, "#42325F"], [0.5, C.deepPurple], [1, "#3B2A63"]]);
  texture(ctx, "linen", seed, alt ? 0.34 : 0.3, FULL, { scale: 1.5 });
  ctx.strokeStyle = alt ? "rgba(77,62,117,0.12)" : "rgba(255,255,255,0.05)";
  ctx.lineWidth = 2;
  for (let v = 90; v < H; v += 100) {
    ctx.beginPath();
    ctx.moveTo(0, v);
    ctx.lineTo(W, v);
    if (v < W) {
      ctx.moveTo(v, 0);
      ctx.lineTo(v, H);
    }
    ctx.stroke();
  }

  const [sx, sy, sw, sh] = [110, 470, 860, 900];
  const head = alt ? C.tinta : C.ivory;
  label(ctx, "BEFORE THE JOURNEY", sx + 4, 384, { font: `700 25px ${fonts.sans}`, color: head, spacing: 3 });
  label(ctx, String(date.getFullYear()), sx + sw - 4, 384, { font: `400 25px ${fonts.sans}`, color: head, spacing: 3, align: "right" });

  const sheet = stampSheet(sw, sh, C.paper, seed);
  withShadow(ctx, "rgba(18,8,40,0.6)", 54, 22, 34, () => ctx.drawImage(sheet, sx, sy));

  const ink = C.tinta;
  let top = sy + 130;
  if (title) {
    const sized = (s: number) => `italic 400 ${s}px ${fonts.serif}`;
    const t = fitText(ctx, title, sized, { maxWidth: 660, maxHeight: 76, maxSize: 58, minSize: 30, leading: 1.2 });
    finishText(ctx, area(t, CX, top, 700), "letterpress", C.mediumPurple, seed, (l) => drawLaid(l, t, sized, CX, top, "center"));
    top += t.height + 28;
    hairline(ctx, CX - 260, CX + 260, top, C.gold, [9, 6]);
    top += 32;
  }
  const accent = accentWord(text);
  const font = (s: number, i: number) => (i === accent ? `italic 400 ${Math.round(s * 1.1)}px ${fonts.serif}` : `700 ${s}px ${fonts.sans}`);
  const bottom = sy + sh - 110;
  const laid = fitText(ctx, text, font, { maxWidth: 680, maxHeight: bottom - top, maxSize: 78, minSize: 30, leading: 1.24 });
  const y = top + (bottom - top - laid.height) / 2;
  finishText(ctx, area(laid, CX, y, 700), "letterpress", ink, seed, (l) => drawLaid(l, laid, font, CX, y, "center"));

  tape(ctx, sx + 72, sy + 34, 330, 98, -0.46, seed);
  attribution(ctx, fonts, assets, 1480, head, alt ? C.deepPurple : C.gold);
};

/* 2. Buku Jurnal: leather ring binder with a page taped to the cover. */
const buku: Painter = (ctx, { text, title, variant, date }, fonts, assets) => {
  const alt = variant % 2 === 1;
  const seed = 31 + variant;
  gradientFill(ctx, FULL, alt ? [[0, "#D9D0E2"], [1, "#C4B8D2"]] : [[0, C.ivory], [1, "#E6DACB"]]);
  texture(ctx, "paper", seed, 0.28, FULL, { scale: 1.2 });

  const cover = alt ? ["#6A5894", C.royalPurple, C.deepPurple] : ["#523F80", "#43316D", C.tinta];
  // Spine
  withShadow(ctx, "rgba(24,12,50,0.5)", 50, 6, 28, () => {
    gradientFill(ctx, [44, 196, 130, 1464], [[0, cover[2]], [0.5, cover[0]], [1, "#22143F"]], true);
  });
  texture(ctx, "leather", seed, 0.34, [44, 196, 130, 1464]);
  ctx.fillStyle = metal(ctx, 118, 0, 150, 0);
  ctx.beginPath();
  ctx.roundRect(120, 214, 28, 1428, 14);
  ctx.fill();

  // Cover
  const [bx, by, bw, bh] = [160, 206, 870, 1444];
  const { c, ctx: k } = makeCanvas(bw, bh);
  k.beginPath();
  k.roundRect(0, 0, bw, bh, [10, 44, 44, 10]);
  k.clip();
  gradientFill(k, [0, 0, bw, bh], [[0, cover[0]], [0.45, cover[1]], [1, cover[2]]]);
  texture(k, "leather", seed, 0.36, [0, 0, bw, bh], { scale: 1.3 });
  k.strokeStyle = "rgba(255,255,255,0.12)";
  k.lineWidth = 5;
  k.beginPath();
  k.roundRect(2, 2, bw - 4, bh - 4, [10, 44, 44, 10]);
  k.stroke();
  withShadow(ctx, "rgba(24,12,50,0.55)", 56, 10, 34, () => ctx.drawImage(c, bx, by));
  for (const y of [360, 480, 600, 1250, 1370, 1490]) ring(ctx, 132, 214, y);

  // Everything on the cover is centred on the visible face, right of the rings.
  const mx = 618;
  label(ctx, "MY JOURNAL", 270, 316, { font: `600 24px ${fonts.sans}`, color: C.champagne, spacing: 4 });
  label(ctx, longDate(date), 962, 316, { font: `400 24px ${fonts.sans}`, color: C.champagne, spacing: 1.5, align: "right" });
  const heading = title || "Before the Journey";
  const hFont = (s: number) => `italic 400 ${s}px ${fonts.serif}`;
  const h = fitText(ctx, heading, hFont, { maxWidth: 680, maxHeight: 110, maxSize: 84, minSize: 34, leading: 1.2 });
  const hy = 362 + (110 - h.height) / 2;
  finishText(ctx, area(h, mx, hy, 700), "foil", C.champagne, seed, (l) => drawLaid(l, h, hFont, mx, hy, "center"));

  // Page
  const [px, py, pw, ph] = [278, 540, 680, 780];
  withShadow(ctx, "rgba(14,6,34,0.6)", 34, 8, 20, () => {
    ctx.fillStyle = C.paper;
    ctx.fillRect(px, py, pw, ph);
  });
  texture(ctx, "paper", seed + 1, 0.36, [px, py, pw, ph]);
  const font = (s: number) => `400 ${s}px ${fonts.serif}`;
  const laid = fitText(ctx, text, font, { maxWidth: 560, maxHeight: 610, maxSize: 72, minSize: 30, leading: 1.32 });
  const y = py + 40 + (ph - 60 - laid.height) / 2;
  finishText(ctx, area(laid, mx, y, 580), "letterpress", C.tinta, seed, (l) => drawLaid(l, laid, font, mx, y, "center"));
  tape(ctx, mx, py + 4, 210, 66, -0.035, seed, false);

  inkStamp(ctx, assets.mark, 868, 1400, 84, "BEFORE THE JOURNEY · RELAX BAITULLAH · ", `700 12px ${fonts.sans}`, C.champagne, seed);
  label(ctx, "A PAGE FROM MY JOURNAL", 278, 1408, { font: `600 24px ${fonts.sans}`, color: C.champagne, spacing: 4 });
  hairline(ctx, 278, 700, 1432, "rgba(245,219,183,0.55)");
  label(ctx, "RELAX BAITULLAH", 278, 1484, { font: `400 27px ${fonts.brand}`, color: C.champagne, spacing: 4 });

  // Strap
  withShadow(ctx, "rgba(10,4,26,0.6)", 26, -2, 14, () => {
    ctx.fillStyle = alt ? C.tinta : "#241542";
    ctx.beginPath();
    ctx.roundRect(966, 860, 150, 132, [66, 0, 0, 66]);
    ctx.fill();
  });
  texture(ctx, "leather", seed + 2, 0.22, [980, 872, 100, 108]);
  screw(ctx, 1028, 926, 27, 0.7);
};

/* 3. Kain Sulam: embroidery on woven cloth, held by four brass screws. */
const kain: Painter = (ctx, { text, title, variant, date }, fonts, assets) => {
  const alt = variant % 2 === 1;
  const seed = 53 + variant;
  gradientFill(ctx, FULL, alt ? [[0, C.lavender], [1, "#75698F"]] : [[0, C.royalPurple], [0.6, "#54457C"], [1, C.deepPurple]]);
  texture(ctx, "paper", seed, 0.16, FULL, { scale: 1.2 });

  // Editorial margin notes
  const iFont = (s: number) => `italic 400 ${s}px ${fonts.serif}`;
  const note = title || "A little space to reflect, prepare, and reconnect.";
  const n = fitText(ctx, note, iFont, { maxWidth: 420, maxHeight: 130, maxSize: title ? 52 : 36, minSize: 26, leading: 1.26 });
  finishText(ctx, [100, 262, 480, n.height + 50], "foil", alt ? C.ivory : C.champagne, seed, (l) => drawLaid(l, n, iFont, 120, 280, "left"));
  hairline(ctx, 900, 960, 304, C.champagne);

  const [px, py, pw, ph] = [120, 480, 840, 900];
  const { c, ctx: k } = makeCanvas(pw, ph);
  k.beginPath();
  k.roundRect(0, 0, pw, ph, 18);
  k.clip();
  const cloth = alt ? [C.ivory, "#E9DFD6"] : ["#46356F", C.tinta];
  gradientFill(k, [0, 0, pw, ph], [[0, cloth[0]], [1, cloth[1]]]);
  // Official pattern corners, used as supplied and woven into the cloth.
  const pat = { w: 330, h: (330 * 584) / 504 };
  k.globalAlpha = alt ? 0.75 : 0.6;
  k.drawImage(assets.patternLeft, 0, 0, pat.w, pat.h);
  k.drawImage(assets.patternRight, pw - pat.w, 0, pat.w, pat.h);
  k.globalAlpha = 1;
  texture(k, "weave", seed, alt ? 0.3 : 0.34, [0, 0, pw, ph]);
  // Hem
  k.strokeStyle = alt ? C.lavender : C.gold;
  k.lineWidth = 4;
  k.setLineDash([17, 9]);
  k.beginPath();
  k.roundRect(24, 24, pw - 48, ph - 48, 10);
  k.stroke();
  withShadow(ctx, "rgba(16,6,38,0.62)", 60, 20, 36, () => ctx.drawImage(c, px, py));
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(px + 1, py + 1, pw - 2, ph - 2, 18);
  ctx.stroke();

  const font = (s: number) => `italic 500 ${s}px ${fonts.serif}`;
  const laid = fitText(ctx, text, font, { maxWidth: 650, maxHeight: 520, maxSize: 86, minSize: 32, leading: 1.26 });
  const y = py + 250 + (540 - laid.height) / 2;
  finishText(ctx, area(laid, CX, y, 680), "stitch", alt ? C.deepPurple : C.champagne, seed, (l) => drawLaid(l, laid, font, CX, y, "center", true), laid.size);

  const inset = 24;
  [[px + inset, py + inset], [px + pw - inset, py + inset], [px + inset, py + ph - inset], [px + pw - inset, py + ph - inset]].forEach(([x, sy], i) => screw(ctx, x, sy, 17, 0.4 + i * 0.9 + variant));

  label(ctx, "Before the Journey", 120, 1448, { font: `italic 400 32px ${fonts.serif}`, color: alt ? C.ivory : C.champagne, spacing: 0 });
  label(ctx, String(date.getFullYear()), 960, 1448, { font: `400 28px ${fonts.sans}`, color: alt ? C.ivory : C.champagne, spacing: 2, align: "right" });
  attribution(ctx, fonts, assets, 1518, C.ivory, alt ? C.ivory : C.gold);
};

/* 4. Catatan Terjepit: tilted note under a brass clip. */
const klip: Painter = (ctx, { text, title, variant }, fonts, assets) => {
  const alt = variant % 2 === 1;
  const seed = 71 + variant;
  gradientFill(ctx, FULL, alt ? [[0, C.royalPurple], [0.45, C.mediumPurple], [1, C.lavender]] : [[0, "#1E1138"], [0.4, C.tinta], [0.72, C.royalPurple], [1, "#2A1A4E"]]);
  texture(ctx, "leather", seed, 0.14, FULL, { scale: 2 });
  scratches(ctx, seed, W, H, "#FFFFFF", 420);

  const scrap = stampSheet(520, 520, C.ivory, seed + 1);
  for (const [x, y, a] of [[1010, 90, 0.62], [40, 1760, 0.6]] as const) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    withShadow(ctx, "rgba(10,4,26,0.5)", 40, 8, 20, () => ctx.drawImage(scrap, -260, -260));
    ctx.restore();
  }

  // Title with an offset ghost, as on an old print
  const heading = title || "Before the Journey";
  const hFont = (s: number) => `300 ${s}px ${fonts.serif}`;
  const h = fitText(ctx, heading, hFont, { maxWidth: 640, maxHeight: 250, maxSize: 124, minSize: 40, leading: 0.98 });
  ctx.save();
  ctx.translate(96, 282 + (250 - h.height) / 2);
  ctx.rotate(-0.035);
  ctx.fillStyle = "rgba(210,183,214,0.2)";
  drawLaid(ctx, h, hFont, 20, 16, "left");
  finishText(ctx, [-20, -20, 720, h.height + 60], "foil", C.ivory, seed, (l) => drawLaid(l, h, hFont, 0, 0, "left"));
  ctx.restore();

  const [sw, sh] = [830, 850];
  const sheet = stampSheet(sw, sh, C.paper, seed);
  ctx.save();
  ctx.translate(CX, 1010);
  ctx.rotate(0.085);
  withShadow(ctx, "rgba(10,4,26,0.62)", 60, 14, 36, () => ctx.drawImage(sheet, -sw / 2, -sh / 2));
  const font = (s: number) => `400 ${s}px ${fonts.serif}`;
  const laid = fitText(ctx, text, font, { maxWidth: 640, maxHeight: 580, maxSize: 76, minSize: 30, leading: 1.3 });
  const y = 50 - laid.height / 2;
  finishText(ctx, area(laid, 0, y, 670), "letterpress", C.tinta, seed, (l) => drawLaid(l, laid, font, 0, y, "center"));
  bulldogClip(ctx, 226, -sh / 2 + 66, 350, 0.09);
  ctx.restore();

  attribution(ctx, fonts, assets, 1530, C.ivory, C.gold);
};

export const TEMPLATES: Record<TemplateId, Painter> = { perangko, buku, kain, klip };
