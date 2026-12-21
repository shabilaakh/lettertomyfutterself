import { CARD_COPY } from "./config";
import { CARD_H, CARD_W, ensureFonts, loadImage, spaced, tint, type CardFonts } from "./generate-card";
import { texture } from "./texture";

/**
 * Archive (male) card, 1080 × 1920: dark Brand Book purple desk, an ivory archive folder held
 * with a paper clip and binder clip, an ink postmark. Same copy as the journal card.
 * The letter is never an input here.
 */

const C = {
  night: "#1B0F36",
  royalPurple: "#5B4C84",
  deepPurple: "#4D3E75",
  tinta: "#34225E",
  gold: "#CEB498",
  champagne: "#F5DBB7",
  ivory: "#F6F2EE",
  folder: "#ECE6E1",
  sheet: "#FCF8F3",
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

export async function renderArchiveCard(canvas: HTMLCanvasElement, fonts: CardFonts) {
  await ensureFonts(fonts);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const mark = await loadImage("/brand/mark.png");
  const markIvory = tint(mark, C.ivory);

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

  // 3. Heading: muted lead, bright second line
  ctx.font = `600 112px ${fonts.sans}`;
  ctx.letterSpacing = "-3px";
  const fade = ctx.createLinearGradient(L, 0, L + 700, 0);
  fade.addColorStop(0, "rgba(246,242,238,0.34)");
  fade.addColorStop(1, "rgba(246,242,238,0.62)");
  ctx.fillStyle = fade;
  ctx.fillText("A Letter to", L, 380);
  ctx.fillStyle = C.ivory;
  ctx.fillText("My Future Self", L, 496);
  ctx.letterSpacing = "0px";

  // 4. Folder
  const fx = L;
  const fy = 600;
  const fw = R - L;
  const fh = 930;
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
  ctx.textAlign = "left";
  spaced(ctx, "[ 01 ]", fx + 48 + 50, fy + 70, 4);
  ctx.textAlign = "right";
  ctx.fillText("TO BE OPENED ON", fx + fw - 48, fy + 70);

  // Content, centered in the folder
  const cx = fx + fw / 2;
  ctx.textAlign = "center";
  ctx.fillStyle = C.tinta;
  ctx.font = `600 92px ${fonts.sans}`;
  ctx.letterSpacing = "-2px";
  ctx.fillText(CARD_COPY.date, cx, fy + 210);
  ctx.letterSpacing = "0px";
  ctx.fillStyle = C.gold;
  ctx.fillRect(cx - 60, fy + 262, 120, 4);

  ctx.fillStyle = C.deepPurple;
  ctx.font = `italic 400 50px ${fonts.serif}`;
  CARD_COPY.verse.forEach((t, i) => ctx.fillText(t, cx, fy + 380 + i * 72));
  ctx.fillStyle = C.royalPurple;
  ctx.font = `500 36px ${fonts.sans}`;
  CARD_COPY.prayer.forEach((t, i) => ctx.fillText(t, cx, fy + 640 + i * 54));
  ctx.fillStyle = "rgba(52,34,94,0.72)";
  ctx.font = `400 29px ${fonts.sans}`;
  ctx.fillText(CARD_COPY.reminder, cx, fy + 760);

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
  ctx.fillText(CARD_COPY.brand, L + 96, by - 18);
  ctx.letterSpacing = "0px";
  ctx.fillStyle = "rgba(246,242,238,0.85)";
  ctx.font = `italic 400 32px ${fonts.serif}`;
  ctx.fillText(CARD_COPY.descriptor, L + 96, by + 26);
}
