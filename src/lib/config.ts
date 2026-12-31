export const INSTAGRAM_URL = "https://www.instagram.com/relaxbaitullah/";

/** Public address of this site. Printed on the share card, so it must keep working once cards are out. */
export const SITE_ADDRESS = "relaxbaitullah.com/alettertomyfutureself";
/** Fixed values only: never a name or an answer. */
export const CARD_SOURCE = "utm_source=sharecard&utm_medium=story";
export const CARD_LINK = `https://${SITE_ADDRESS}?${CARD_SOURCE}`;

/** Official channels shown on the last screen. Add a line here to show another one. */
export const CHANNELS = [
  { id: "instagram", name: "Instagram", detail: "@relaxbaitullah", url: INSTAGRAM_URL },
  { id: "whatsapp", name: "WhatsApp", detail: "+62 851-2637-5583", url: "https://wa.me/6285126375583" },
  { id: "website", name: "Website", detail: "relaxbaitullah.com", url: "https://relaxbaitullah.com" },
  { id: "email", name: "Email", detail: "relaxbaitullah@gmail.com", url: "mailto:relaxbaitullah@gmail.com" },
] as const;

/** Draft mode: shows the draft strip and keeps search engines out. */
export const IS_DRAFT = process.env.NEXT_PUBLIC_DRAFT !== "false";
