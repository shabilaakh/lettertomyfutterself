import { makeCanvas, texture } from "./texture";

/** Text layout and the textured ways of printing it. */

type FontOf = (size: number, word: number) => string;

export type Laid = {
  size: number;
  lineHeight: number;
  height: number;
  lines: { words: { text: string; index: number; x: number }[]; width: number }[];
};

type Fit = { maxWidth: number; maxHeight: number; maxSize: number; minSize: number; leading: number };

/** Breaks a single over-long word (a link, a run of letters) so it can never leave the design. */
function breakWord(ctx: CanvasRenderingContext2D, word: string, maxWidth: number): string[] {
  if (ctx.measureText(word).width <= maxWidth) return [word];
  const parts: string[] = [];
  let part = "";
  for (const ch of word) {
    if (part && ctx.measureText(part + ch).width > maxWidth) {
      parts.push(part);
      part = ch;
    } else part += ch;
  }
  return part ? [...parts, part] : parts;
}

function layout(ctx: CanvasRenderingContext2D, text: string, size: number, fontOf: FontOf, maxWidth: number, leading: number): Laid {
  const lines: Laid["lines"] = [];
  let index = 0;
  const space = size * 0.25;
  for (const paragraph of text.trim().split(/\n+/)) {
    let line: Laid["lines"][number] = { words: [], width: 0 };
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      ctx.font = fontOf(size, index);
      for (const part of breakWord(ctx, word, maxWidth)) {
        const w = ctx.measureText(part).width;
        if (line.words.length && line.width + space + w > maxWidth) {
          lines.push(line);
          line = { words: [], width: 0 };
        }
        const x = line.words.length ? line.width + space : 0;
        line.words.push({ text: part, index, x });
        line.width = x + w;
      }
      index++;
    }
    if (line.words.length) lines.push(line);
  }
  const lineHeight = size * leading;
  return { size, lineHeight, height: lines.length * lineHeight, lines };
}

/** Largest size at which the whole text fits the box. The text itself is never cut. */
export function fitText(ctx: CanvasRenderingContext2D, text: string, fontOf: FontOf, fit: Fit): Laid {
  let laid = layout(ctx, text, fit.maxSize, fontOf, fit.maxWidth, fit.leading);
  for (let size = fit.maxSize; size > fit.minSize && laid.height > fit.maxHeight; ) {
    size -= 2;
    laid = layout(ctx, text, size, fontOf, fit.maxWidth, fit.leading);
  }
  // Many short lines can still overflow at the minimum size: keep shrinking rather than clip.
  while (laid.height > fit.maxHeight && laid.size > 14) laid = layout(ctx, text, laid.size - 2, fontOf, fit.maxWidth, fit.leading);
  return laid;
}

const RTL = /[\u0590-\u08ff\ufb1d-\ufefc]/;

export function drawLaid(ctx: CanvasRenderingContext2D, laid: Laid, fontOf: FontOf, x: number, y: number, align: "left" | "center", stroke = false) {
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  laid.lines.forEach((line, i) => {
    const left = align === "center" ? x - line.width / 2 : x;
    const baseline = y + laid.lineHeight * i + laid.lineHeight * 0.5 + laid.size * 0.32;
    const paint = (text: string, px: number) => {
      ctx.fillText(text, px, baseline);
      if (stroke) ctx.strokeText(text, px, baseline);
    };
    // Arabic script needs the whole line in one run so word order and joining stay correct.
    if (line.words.some((w) => RTL.test(w.text))) {
      ctx.font = fontOf(laid.size, line.words[0].index);
      paint(line.words.map((w) => w.text).join(" "), left);
      return;
    }
    for (const w of line.words) {
      ctx.font = fontOf(laid.size, w.index);
      paint(w.text, left + w.x);
    }
  });
}

export type Finish = "letterpress" | "stitch" | "foil";

/**
 * Prints text with a physical finish:
 * - letterpress: pressed into paper, with worn ink flecks
 * - stitch: satin-stitch thread with a raised edge
 * - foil: metallic gradient, slightly rubbed
 */
export function finishText(
  ctx: CanvasRenderingContext2D,
  [x, y, w, h]: readonly [number, number, number, number],
  finish: Finish,
  color: string,
  seed: number,
  draw: (layer: CanvasRenderingContext2D) => void,
  size = 60,
) {
  const { c, ctx: t } = makeCanvas(w, h);
  t.fillStyle = color;
  t.strokeStyle = color;
  t.lineJoin = "round";
  t.lineWidth = size * 0.022;
  t.translate(-x, -y);
  draw(t);
  t.setTransform(1, 0, 0, 1, 0, 0);

  const shade = (fill: string) => {
    const s = makeCanvas(w, h);
    s.ctx.drawImage(c, 0, 0);
    s.ctx.globalCompositeOperation = "source-in";
    s.ctx.fillStyle = fill;
    s.ctx.fillRect(0, 0, w, h);
    return s.c;
  };

  if (finish === "stitch") {
    const lift = size * 0.04;
    ctx.drawImage(shade("rgba(24,12,48,0.4)"), x + lift * 0.5, y + lift);
    t.globalCompositeOperation = "source-atop";
    t.lineCap = "butt";
    const pitch = Math.max(3.4, size * 0.07);
    for (let i = -h; i < w; i += pitch) {
      for (const [offset, tone] of [[0, "rgba(40,24,78,0.5)"], [pitch / 2, "rgba(255,255,255,0.42)"]] as const) {
        t.strokeStyle = tone;
        t.lineWidth = pitch * 0.32;
        t.beginPath();
        t.moveTo(i + offset, h);
        t.lineTo(i + offset + h, 0);
        t.stroke();
      }
    }
    ctx.drawImage(shade("rgba(255,255,255,0.5)"), x - 1, y - 1);
    ctx.drawImage(c, x, y);
    return;
  }

  if (finish === "foil") {
    t.globalCompositeOperation = "source-atop";
    const g = t.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.32, "rgba(255,250,238,0.55)");
    g.addColorStop(0.5, "rgba(255,255,255,0)");
    g.addColorStop(0.74, "rgba(110,78,44,0.28)");
    g.addColorStop(1, "rgba(255,250,238,0.35)");
    t.fillStyle = g;
    t.fillRect(0, 0, w, h);
    texture(t, "leather", seed, 0.5, [0, 0, w, h], { atop: true });
  } else {
    texture(t, "paper", seed, 0.55, [0, 0, w, h], { atop: true });
  }
  t.globalCompositeOperation = "destination-out";
  texture(t, "speckle", seed, finish === "foil" ? 0.5 : 0.62, [0, 0, w, h]);
  t.globalCompositeOperation = "source-over";

  // Light catches the lower lip of the pressed letter.
  ctx.drawImage(shade(finish === "foil" ? "rgba(20,10,44,0.55)" : "rgba(255,255,255,0.85)"), x + 1.5, y + 2);
  ctx.drawImage(c, x, y);
}

/** Letter-spaced small caps line. Spaced by hand because older Safari lacks canvas letterSpacing. */
export function label(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: { font: string; color: string; spacing: number; align?: "left" | "center" | "right" },
) {
  ctx.save();
  ctx.font = opts.font;
  ctx.fillStyle = opts.color;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + opts.spacing * (chars.length - 1);
  let cx = opts.align === "center" ? x - total / 2 : opts.align === "right" ? x - total : x;
  chars.forEach((ch, i) => {
    ctx.fillText(ch, cx, y);
    cx += widths[i] + opts.spacing;
  });
  ctx.restore();
}
