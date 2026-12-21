import { C } from "./types";
import { makeCanvas, rng, texture } from "./texture";

/** Paper goods and hardware shared by the four templates. */

type Box = readonly [number, number, number, number];

/** Metal in the brand's champagne gold. */
export function metal(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#8A6A35");
  g.addColorStop(0.18, C.champagne);
  g.addColorStop(0.36, "#B08F63");
  g.addColorStop(0.55, "#FFF6E6");
  g.addColorStop(0.72, C.gold);
  g.addColorStop(1, "#7A5C30");
  return g;
}

export function withShadow(ctx: CanvasRenderingContext2D, color: string, blur: number, dx: number, dy: number, draw: () => void) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = dx;
  ctx.shadowOffsetY = dy;
  draw();
  ctx.restore();
}

/** Sheet with punched stamp edges, returned as its own layer so it can cast a shadow and tilt. */
export function stampSheet(w: number, h: number, color: string, seed: number, hole = 17, gap = 52): HTMLCanvasElement {
  const { c, ctx } = makeCanvas(w, h);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  const glow = ctx.createLinearGradient(0, 0, w, h);
  glow.addColorStop(0, "rgba(255,255,255,0.28)");
  glow.addColorStop(1, "rgba(206,180,152,0.2)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  texture(ctx, "paper", seed, 0.36, [0, 0, w, h]);
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "#000";
  const nx = Math.round(w / gap);
  const ny = Math.round(h / gap);
  const punch = (x: number, y: number) => {
    ctx.beginPath();
    ctx.arc(x, y, hole, 0, Math.PI * 2);
    ctx.fill();
  };
  for (let i = 0; i < nx; i++) {
    const x = ((i + 0.5) * w) / nx;
    punch(x, 0);
    punch(x, h);
  }
  for (let i = 0; i < ny; i++) {
    const y = ((i + 0.5) * h) / ny;
    punch(0, y);
    punch(w, y);
  }
  return c;
}

/** Translucent grid tape with torn ends. */
export function tape(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number, angle: number, seed: number, grid = true) {
  const r = rng(seed + 5);
  const { c, ctx: t } = makeCanvas(w, h);
  t.beginPath();
  t.moveTo(8, 0);
  t.lineTo(w - 8, 0);
  for (let y = 0; y <= h; y += 9) t.lineTo(w - r() * 10, y);
  t.lineTo(w - 8, h);
  t.lineTo(8, h);
  for (let y = h; y >= 0; y -= 9) t.lineTo(r() * 10, y);
  t.closePath();
  t.fillStyle = "#E9E1EC";
  t.fill();
  t.globalCompositeOperation = "source-atop";
  if (grid) {
    t.strokeStyle = "rgba(77,62,117,0.5)";
    t.lineWidth = 1.6;
    for (let x = 14; x < w; x += 25) {
      t.beginPath();
      t.moveTo(x, 0);
      t.lineTo(x, h);
      t.stroke();
    }
    for (let y = 12; y < h; y += 25) {
      t.beginPath();
      t.moveTo(0, y);
      t.lineTo(w, y);
      t.stroke();
    }
  }
  // Creases
  for (let i = 0; i < 5; i++) {
    const x = r() * w;
    const g = t.createLinearGradient(x, 0, x + 26, 8);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.5, `rgba(255,255,255,${0.3 + r() * 0.4})`);
    g.addColorStop(0.56, "rgba(52,34,94,0.16)");
    g.addColorStop(1, "rgba(52,34,94,0)");
    t.fillStyle = g;
    t.fillRect(0, 0, w, h);
  }
  texture(t, "paper", seed, 0.6, [0, 0, w, h], { atop: true });
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.globalAlpha = 0.94;
  withShadow(ctx, "rgba(20,10,44,0.35)", 14, 2, 8, () => ctx.drawImage(c, -w / 2, -h / 2));
  ctx.restore();
}

export function screw(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, turn: number) {
  withShadow(ctx, "rgba(16,8,36,0.6)", 8, 2, 4, () => {
    ctx.fillStyle = metal(ctx, x - r, y - r, x + r, y + r);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.strokeStyle = "rgba(70,48,20,0.75)";
  ctx.lineWidth = r * 0.24;
  ctx.beginPath();
  ctx.moveTo(-r * 0.62, 0);
  ctx.lineTo(r * 0.62, 0);
  ctx.stroke();
  ctx.restore();
}

/** Binder ring passing from the spine into a punched hole. */
export function ring(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number) {
  ctx.fillStyle = "#170C30";
  ctx.beginPath();
  ctx.arc(x1, y, 17, 0, Math.PI * 2);
  ctx.fill();
  withShadow(ctx, "rgba(10,4,26,0.65)", 10, 0, 9, () => {
    ctx.strokeStyle = metal(ctx, 0, y - 24, 0, y + 6);
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y + 4);
    ctx.bezierCurveTo(x0 + 18, y - 20, x1 - 24, y - 20, x1, y);
    ctx.stroke();
  });
}

/** Bulldog clip, drawn around its own bottom centre. */
export function bulldogClip(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, angle: number) {
  const k = w / 400;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(k, k);
  withShadow(ctx, "rgba(12,5,30,0.6)", 34 * k, 10 * k, 26 * k, () => {
    // Handle
    ctx.fillStyle = metal(ctx, -110, -250, 120, -60);
    ctx.beginPath();
    ctx.moveTo(-84, -84);
    ctx.bezierCurveTo(-60, -128, -66, -150, -78, -184);
    ctx.arc(0, -226, 88, 2.6, 0.54);
    ctx.bezierCurveTo(66, -150, 60, -128, 84, -84);
    ctx.closePath();
    ctx.fill();
  });
  ctx.strokeStyle = "rgba(255,250,238,0.75)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -226, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(90,64,30,0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -226, 42, 0, Math.PI * 2);
  ctx.stroke();
  // Jaw
  withShadow(ctx, "rgba(12,5,30,0.55)", 22 * k, 6 * k, 18 * k, () => {
    const g = ctx.createLinearGradient(0, -92, 0, 14);
    g.addColorStop(0, "#8A6A35");
    g.addColorStop(0.16, "#FFF6E6");
    g.addColorStop(0.34, C.gold);
    g.addColorStop(0.5, "#6B4F28");
    g.addColorStop(0.62, "#B08F63");
    g.addColorStop(0.84, C.champagne);
    g.addColorStop(1, "#8A6A35");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(-200, -92, 400, 106, 16);
    ctx.fill();
  });
  ctx.fillStyle = "rgba(255,255,255,0.3)";
  ctx.fillRect(-190, -80, 380, 5);
  ctx.restore();
}

/** Official single-colour brandmark in an official colour. Never redrawn, never tilted. */
export function mark(ctx: CanvasRenderingContext2D, img: HTMLImageElement, color: string, cx: number, cy: number, w: number) {
  const { c, ctx: t } = makeCanvas(img.naturalWidth, img.naturalHeight);
  t.drawImage(img, 0, 0);
  t.globalCompositeOperation = "source-in";
  t.fillStyle = color;
  t.fillRect(0, 0, c.width, c.height);
  const h = (w * c.height) / c.width;
  ctx.drawImage(c, cx - w / 2, cy - h / 2, w, h);
}

/** Round ink stamp around the brandmark. */
export function inkStamp(ctx: CanvasRenderingContext2D, img: HTMLImageElement, cx: number, cy: number, r: number, text: string, font: string, color: string, seed: number) {
  const size = r * 2 + 12;
  const { c, ctx: t } = makeCanvas(size, size);
  const o = size / 2;
  t.strokeStyle = color;
  t.fillStyle = color;
  for (const [radius, width] of [[r, 4], [r - 8, 1.5], [r * 0.62, 2]] as const) {
    t.lineWidth = width;
    t.beginPath();
    t.arc(o, o, radius, 0, Math.PI * 2);
    t.stroke();
  }
  t.font = font;
  t.textAlign = "center";
  t.textBaseline = "middle";
  const chars = [...text];
  chars.forEach((ch, i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / chars.length;
    t.save();
    t.translate(o + Math.cos(a) * r * 0.78, o + Math.sin(a) * r * 0.78);
    t.rotate(a + Math.PI / 2);
    t.fillText(ch, 0, 0);
    t.restore();
  });
  mark(t, img, color, o, o, r * 0.74);
  t.globalCompositeOperation = "destination-out";
  texture(t, "speckle", seed + 3, 0.7, [0, 0, size, size]);
  ctx.drawImage(c, cx - o, cy - o);
}

export function hairline(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, color: string, dash: number[] = []) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.lineTo(x1, y);
  ctx.stroke();
  ctx.restore();
}

export function gradientFill(ctx: CanvasRenderingContext2D, [x, y, w, h]: Box, stops: readonly (readonly [number, string])[], diagonal = true) {
  const g = ctx.createLinearGradient(x, y, diagonal ? x + w : x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}
