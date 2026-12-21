export const TEMPLATE_IDS = ["perangko", "buku", "kain", "klip"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const TEMPLATE_NAMES: Record<TemplateId, string> = {
  perangko: "Perangko",
  buku: "Buku Jurnal",
  kain: "Kain Sulam",
  klip: "Catatan Terjepit",
};

export const STORY_W = 1080;
export const STORY_H = 1920;

export type StoryInput = {
  /** The text the user reviewed. Drawn exactly as given. */
  text: string;
  title: string;
  /** Increases with "Generate again": switches colourway and texture seed. */
  variant: number;
  date: Date;
};

export type StoryFonts = { serif: string; sans: string; brand: string };

export type StoryAssets = {
  mark: HTMLImageElement;
  patternLeft: HTMLImageElement;
  patternRight: HTMLImageElement;
};

export type Painter = (ctx: CanvasRenderingContext2D, input: StoryInput, fonts: StoryFonts, assets: StoryAssets) => void;

/** Brand Book colours. */
export const C = {
  deepPurple: "#4D3E75",
  royalPurple: "#5B4C84",
  mediumPurple: "#6752A0",
  lavender: "#867AA2",
  gold: "#CEB498",
  champagne: "#F5DBB7",
  ivory: "#F6F2EE",
  paper: "#FCF8F3",
  tinta: "#34225E",
} as const;
