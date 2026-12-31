export const INSTAGRAM_HANDLE = "@relaxbaitullah";
export const INSTAGRAM_URL = "https://www.instagram.com/relaxbaitullah/";

/** Public address of this site, used by "Copy link". Share cards point to the Instagram bio instead. */
export const SITE_ADDRESS = "relaxbaitullah.com/alettertomyfutureself";
/** Fixed values only: never a name or an answer. */
export const CARD_SOURCE = "utm_source=sharecard&utm_medium=story";
export const CARD_LINK = `https://${SITE_ADDRESS}?${CARD_SOURCE}`;

/** Official channels shown on the last screen. Add a line here to show another one. */
export const CHANNELS = [
  { id: "instagram", name: "Instagram", detail: INSTAGRAM_HANDLE, url: INSTAGRAM_URL },
  { id: "whatsapp", name: "WhatsApp", detail: "+62 851-2637-5583", url: "https://wa.me/6285126375583" },
  { id: "website", name: "Website", detail: "relaxbaitullah.com", url: "https://relaxbaitullah.com" },
  { id: "email", name: "Email", detail: "relaxbaitullah@gmail.com", url: "mailto:relaxbaitullah@gmail.com" },
] as const;

/** True everywhere except the public (production) site: keeps search engines out and lets a tester past the contact step without the Sheet. */
export const IS_DRAFT = process.env.NEXT_PUBLIC_DRAFT !== "false";
