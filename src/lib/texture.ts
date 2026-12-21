/** Procedural materials for the Story canvas. Everything is seeded, so one variant always looks the same. */

export type Rng = () => number;

export function rng(seed: number): Rng {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  return { c, ctx };
}

export type Material = "paper" | "leather" | "linen" | "weave" | "speckle";

const TILE = 256;
const cache = new Map<string, HTMLCanvasElement>();

/** Smooth noise that wraps at the tile edge, so the pattern repeats without seams. */
function wrapNoise(r: Rng, cells: number): Float32Array {
  const grid = Float32Array.from({ length: cells * cells }, () => r());
  const out = new Float32Array(TILE * TILE);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < TILE; y++) {
    const gy = (y / TILE) * cells;
    const y0 = Math.floor(gy);
    const fy = smooth(gy - y0);
    const row0 = (y0 % cells) * cells;
    const row1 = ((y0 + 1) % cells) * cells;
    for (let x = 0; x < TILE; x++) {
      const gx = (x / TILE) * cells;
      const x0 = Math.floor(gx);
      const fx = smooth(gx - x0);
      const a = x0 % cells;
      const b = (x0 + 1) % cells;
      const top = grid[row0 + a] + (grid[row0 + b] - grid[row0 + a]) * fx;
      const bottom = grid[row1 + a] + (grid[row1 + b] - grid[row1 + a]) * fx;
      out[y * TILE + x] = top + (bottom - top) * fy;
    }
  }
  return out;
}

function heightMap(material: Material, r: Rng): Float32Array {
  const h = new Float32Array(TILE * TILE);
  const add = (cells: number, weight: number) => {
    const n = wrapNoise(r, cells);
    for (let i = 0; i < h.length; i++) h[i] += n[i] * weight;
  };
  if (material === "paper") {
    add(128, 0.7);
    add(48, 0.9);
    add(12, 0.5);
  } else if (material === "leather") {
    add(64, 1.6);
    add(28, 2.4);
    add(128, 0.5);
  } else {
    // Woven materials: over-under threads with uneven thickness.
    const pitch = material === "linen" ? 4 : 8;
    const n = TILE / pitch;
    const warp = Array.from({ length: n }, () => 0.6 + r() * 0.8);
    const weft = Array.from({ length: n }, () => 0.6 + r() * 0.8);
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) {
        const cx = Math.floor(x / pitch);
        const cy = Math.floor(y / pitch);
        const over = (cx + cy) % 2 === 0;
        const across = ((over ? y : x) % pitch) / pitch;
        const along = ((over ? x : y) % pitch) / pitch;
        const round = Math.sin(across * Math.PI) * (0.65 + 0.35 * Math.sin(along * Math.PI));
        h[y * TILE + x] = round * (over ? weft[cy] : warp[cx]) * 1.5;
      }
    }
    add(128, 0.6);
  }
  return h;
}

/** Light-and-shadow tile: transparent, with white highlights and dark-purple shade. */
function tile(material: Material, seed: number): HTMLCanvasElement {
  const key = `${material}:${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const r = rng(seed + material.length * 97);
  const { c, ctx } = makeCanvas(TILE, TILE);
  const img = ctx.createImageData(TILE, TILE);
  if (material === "speckle") {
    // Mask for worn ink: mostly clear, with small opaque flecks.
    const fine = wrapNoise(r, 128);
    const broad = wrapNoise(r, 14);
    for (let i = 0; i < fine.length; i++) {
      const wear = fine[i] * 0.72 + broad[i] * 0.28;
      img.data[i * 4 + 3] = Math.max(0, Math.min(1, (wear - 0.6) * 7)) * 255;
    }
  } else {
    const h = heightMap(material, r);
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) {
        const i = y * TILE + x;
        const prev = ((y + TILE - 1) % TILE) * TILE + ((x + TILE - 1) % TILE);
        const slope = h[i] - h[prev];
        const o = i * 4;
        const light = slope > 0;
        img.data[o] = light ? 255 : 30;
        img.data[o + 1] = light ? 255 : 16;
        img.data[o + 2] = light ? 255 : 58;
        img.data[o + 3] = Math.min(1, Math.abs(slope)) * 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  if (cache.size > 24) cache.clear();
  cache.set(key, c);
  return c;
}

/** Lays a material over whatever is already painted in the rectangle (or only on painted pixels with `atop`). */
export function texture(
  ctx: CanvasRenderingContext2D,
  material: Material,
  seed: number,
  alpha: number,
  [x, y, w, h]: readonly [number, number, number, number],
  opts: { atop?: boolean; scale?: number } = {},
) {
  const pattern = ctx.createPattern(tile(material, seed), "repeat");
  if (!pattern) return;
  ctx.save();
  if (opts.atop) ctx.globalCompositeOperation = "source-atop";
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  const s = opts.scale ?? 1;
  ctx.scale(s, s);
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, w / s, h / s);
  ctx.restore();
}

/** Fine scratches and dust, as on an old book cover. */
export function scratches(ctx: CanvasRenderingContext2D, seed: number, w: number, h: number, color: string, count: number) {
  const r = rng(seed);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const x = r() * w;
    const y = r() * h;
    ctx.globalAlpha = 0.04 + r() * 0.12;
    if (r() < 0.45) {
      ctx.beginPath();
      ctx.arc(x, y, 0.6 + r() * 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const a = r() * Math.PI;
      const len = 14 + r() * 60;
      ctx.lineWidth = 0.6 + r() * 0.9;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + r() * 10, y + Math.sin(a) * len * 0.5 - r() * 10, x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    }
  }
  ctx.restore();
}
