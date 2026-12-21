# A Letter to My Future Self — Relax Baitullah

Interactive microsite for the *A Letter to My Future Self* campaign. Participants write a private letter to themselves (to be opened on 1 January 2028) and receive a shareable 1080 × 1920 PNG keepsake card that **never contains the letter**.

- Framework: Next.js 16 (App Router) + TypeScript + Tailwind CSS 4
- Hosting: Vercel
- Mode: **Card Only** (MVP). The letter is never sent to a server, stored, or logged.

## Screens

Welcome → Reflection → Letter Editor → Preview → Privacy Choice → Digital Card → Completion
(all in `src/components/Experience.tsx`; the browser back button moves between steps).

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
| `NEXT_PUBLIC_RETURN_URL` | Instagram @relaxbaitullah | Target of "Return to Relax Baitullah" (never a sales page by default) |

`RETENTION_ENABLED` stays `false` until Option B (Save Until 2028) has consent, email verification, encryption, expiring links, deletion and retention policies implemented and tested.

## Privacy design

- Letter lives only in React state in the participant's browser. No `localStorage`, cookies, query strings or network requests carry it.
- The card is drawn on a `<canvas>` in the browser (`src/lib/card.ts`); the letter is not an input to it.
- Analytics (`src/lib/analytics.ts`) accept only whitelisted event names with fixed enum values, so free text cannot be sent. Page view URLs are stripped of query and hash.
- Content-Security-Policy allows only `'self'` for scripts, connections, images and fonts (fonts are self-hosted by `next/font`).
- Participants can optionally save their own copy (`.txt`) and an `.ics` reminder for 1 Jan 2028. Both are generated on-device; the reminder never includes the letter.

## Analytics events

`page_view` (automatic), `start_letter`, `prompt_selected {prompt}`, `reflection_skipped`, `preview_opened`, `privacy_option_selected {option}`, `card_generated {with_signature}`, `card_downloaded`, `card_shared {method}`, `campaign_completed`.

Vercel Web Analytics: page views work on every plan; **custom events need a Vercel Pro plan**. Enable Web Analytics in the Vercel project settings.

## Brand assets

`public/brand/` holds the official brandmark (purple, gold, white) exported from the Brand Book asset folder, resized only. The full horizontal/vertical logos are not used yet because their descriptor reads "umrah & hajj" (license is PPIU / Umrah); swap them in once a corrected logo is supplied. The official pattern (`Pattern_Resmi`) is not yet included.

## Deploy

Push to the connected GitHub repo, or `vercel --prod`. No environment variables are required for Card Only mode.

## QA

See `docs/QA-REPORT.md`. Re-run the automated flow with `docs/qa-script.js` (Playwright, against `next start -p 3100`).
