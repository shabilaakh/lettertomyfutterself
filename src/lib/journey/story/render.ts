import { TEMPLATES } from "./templates";
import { STORY_H, STORY_W, type StoryAssets, type StoryFonts, type StoryInput, type TemplateId } from "./types";

/** Renders a Story to a 1080 × 1920 PNG entirely on the user's device. */

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

let assets: Promise<StoryAssets> | null = null;

function loadAssets(): Promise<StoryAssets> {
  assets ??= Promise.all(["/brand/mark.png", "/brand/pattern-sudut-kiri.svg", "/brand/pattern-sudut-kanan.svg"].map(loadImage))
    .then(([mark, patternLeft, patternRight]) => ({ mark, patternLeft, patternRight }))
    .catch((e) => {
      assets = null; // allow a retry after a dropped connection
      throw e;
    });
  return assets;
}

async function loadFonts(text: string): Promise<StoryFonts> {
  const el = document.querySelector("[data-journey]") ?? document.documentElement;
  const css = getComputedStyle(el);
  const read = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  const fonts: StoryFonts = {
    serif: read("--font-newsreader", "Georgia, serif"),
    sans: read("--font-hanken", "Arial, sans-serif"),
    brand: read("--font-marcellus", "Georgia, serif"),
  };
  const faces = [
    `300 40px ${fonts.serif}`,
    `400 40px ${fonts.serif}`,
    `italic 400 40px ${fonts.serif}`,
    `italic 500 40px ${fonts.serif}`,
    `400 40px ${fonts.sans}`,
    `600 40px ${fonts.sans}`,
    `700 40px ${fonts.sans}`,
    `400 40px ${fonts.brand}`,
  ];
  // Passing the text loads the matching subsets too. A missing font falls back rather than failing.
  await Promise.all(faces.map((f) => document.fonts?.load(f, `Aa${text}`))).catch(() => undefined);
  return fonts;
}

export async function renderStory(template: TemplateId, input: StoryInput): Promise<Blob> {
  const [a, fonts] = await Promise.all([loadAssets(), loadFonts(input.text + input.title)]);
  const canvas = document.createElement("canvas");
  canvas.width = STORY_W;
  canvas.height = STORY_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  TEMPLATES[template](ctx, input, fonts, a);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed"))), "image/png"),
  );
  // Release the pixel buffer now: iOS Safari caps total canvas memory.
  canvas.width = canvas.height = 0;
  return blob;
}
