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

---

# Before the Journey (`/before-the-journey`)

Digital journal and Instagram Story generator, in the same Next.js app: **choose a journey → write → save → four Story designs → edit → download or share**. No account, no server, no AI.

| Path | Role |
|---|---|
| `src/lib/journey/content.ts` | All copy: journeys, categories, prompts, limits, Relax links per category |
| `src/lib/journey/storage.ts` | Entries and unsaved drafts in `localStorage` |
| `src/lib/journey/sentences.ts` | Splits an entry into the user's own sentences and suggests one, unchanged |
| `src/lib/journey/story/` | Story renderer: `templates.ts` (four designs), `objects.ts` (tape, rings, clip), `texture.ts` (paper, leather, linen, weave), `text.ts` (fitting, letterpress, stitch, foil) |
| `src/components/journey/` | Screens; `JourneyApp.tsx` holds the state |

## Rendering approach

Stories are drawn with Canvas 2D in the browser at exactly 1080 × 1920 and exported with `toBlob`. HTML-to-image was not used because it depends on `foreignObject`, which is unreliable for fonts in Safari and in-app browsers. Text is measured, wrapped and sized to fit; it is never cut. Over 240 characters, the user shortens it or picks a sentence. Key content stays between y = 250 and 1580, clear of Instagram's controls.

**Using supplied SVG templates.** The brief mentions Day 1–4 SVG files, which were not supplied; the four designs follow the reference images instead. To adopt an SVG: put its artwork (text removed, with `width` and `height` set) in `public/brand/`, load it in `render.ts`, and `drawImage` it as the background of a painter in `templates.ts`. Dynamic text keeps using `fitText` and `finishText`.

"Generate Again" alternates between two colourways and changes the texture seed.

## Privacy

Entries, drafts, Story text and titles stay in `localStorage` and memory. Analytics accept only fixed values (journey, category, template), so written text has no path out. `/before-the-journey/privasi` explains this to users. Safari may clear storage for sites not visited for a while; export/backup is planned for phase 2.

## Analytics events

`microsite_visit`, `journey_selected`, `journal_opened`, `journal_started`, `journal_saved`, `story_generated`, `template_selected`, `story_downloaded`, `share_clicked`, `relax_service_clicked`. Custom events need a Vercel Pro plan.

## QA

`docs/qa-journey.js` runs the whole flow in four viewports; results are in `docs/QA-JOURNEY.md`.
