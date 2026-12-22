# A Letter to My Future Self — Relax Baitullah

Interactive microsite for the *A Letter to My Future Self* campaign (handoff v2). **Write → Keep → Remember**: participants write a private letter, keep it (copy / .txt download), get a shareable 1080 × 1920 PNG keepsake card that **never contains the letter**, and can add a calendar reminder for 1 January 2028.

- Framework: Next.js 16 (App Router) + TypeScript + Tailwind CSS 4
- Hosting: Vercel
- No database, no login, no email. The letter is never sent to a server, stored, or logged.
- Visual direction (v3, 22 Dec 2026): same material language as Before the Journey: leather ring-journal cover, lit paper with grid, washi tape, punched binder holes, foil and worn-ink lettering, Marcellus brand name. Brand Book V3 colours and type only. Shared CSS lives in `src/app/materials.css` (same rules as `journey.css`), canvas textures in `src/lib/texture.ts`.
- Two looks (22 Dec 2026): a first screen offers Sakinah Edition (lembut & hangat) and Tawakkul Edition (elegan & tenang); it only changes the look, not a gender question. Sakinah keeps the journal look; Tawakkul uses the "archive" look (`src/components/archive/`): dark Brand Book purple desk, frosted glass panels, ivory archive folder with paper clip and binder clip, ink postmark, Hanken Grotesk headings with muted lead words, flat gold arrow as the single accent. Its card is `src/lib/generate-card-archive.ts`. The archive screens and the look picker read copy from `src/lib/copy.ts`; the journal screens still hold the same strings inline (move them to `copy.ts` when copy next changes). The choice is kept in memory only: never stored, sent or tracked.

## Screens

Welcome → Reflection → Letter Editor → Letter Preview (Edit / Copy / Download .txt / Generate Digital Card) → Digital Card → Calendar Reminder → Completion.
Each screen is a component in `src/components/`; `Experience.tsx` holds the state. The browser back button moves between steps.

Plus `/privasi`, the plain-language processing disclosure linked from Welcome and Privacy Choice.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Configuration

Edit `src/lib/config.ts` or set environment variables in Vercel:

| Variable | Default | Effect |
|---|---|---|
| `NEXT_PUBLIC_DRAFT` | draft on | `false` removes the "Draf uji" strip and allows search indexing |
| `NEXT_PUBLIC_SHOW_TAGLINE` | off | `true` shows the tagline on the Completion screen (decision 21 Dec 2026: hidden) |
| `NEXT_PUBLIC_TAGLINE` | brand book tagline | Tagline text if shown |

## Privacy design

- Letter lives only in React state in the participant's browser. No `localStorage`, cookies, query strings or network requests carry it.
- The card is drawn on a `<canvas>` in the browser (`src/lib/generate-card.ts`); the letter is not an input to it. Canvas was chosen over an HTML-to-image library for exact 1080 × 1920 output and no extra dependency.
- Analytics (`src/lib/analytics.ts`) accept only whitelisted event names with fixed enum values, so free text cannot be sent. Page view URLs are stripped of query and hash.
- Content-Security-Policy allows only `'self'` for scripts, connections, images and fonts (fonts are self-hosted by `next/font`).
- Copy, `.txt` download and the `.ics` reminder (`src/lib/download-letter.ts`, `src/lib/generate-ics.ts`) are all generated on-device. The reminder is 1 Jan 2028 09:00 floating local time, 15 minutes, alert at event time, and never includes the letter. A Google Calendar template link is offered as fallback.

## Analytics events

`page_view` (automatic), `start_campaign`, `prompt_selected {prompt}`, `preview_opened`, `letter_copied`, `letter_downloaded`, `card_generated`, `card_downloaded`, `card_shared {method}`, `calendar_downloaded`, `calendar_google_opened`, `campaign_completed`.

Vercel Web Analytics: page views work on every plan; **custom events need a Vercel Pro plan**. Enable Web Analytics in the Vercel project settings.

## Brand assets

`public/brand/mark.png` is the official single-colour brandmark (from the Brand Book asset folder, resized only). It is applied as a mask so it renders in the official purple, gold or white variants. The full horizontal/vertical logos are not used yet because their descriptor reads "umrah & hajj" (license is PPIU / Umrah); swap them in once a corrected logo is supplied (decision 21 Dec 2026: brandmark + typeset name until then). The official pattern (`Pattern_Resmi`) is not yet included.

## Deploy

Push to the connected GitHub repo, or `vercel --prod`. No environment variables are required for Card Only mode.

## QA

See `docs/QA-REPORT.md`. Re-run the automated flow with `docs/qa-script.js` (Playwright, against `next start -p 3100`).
