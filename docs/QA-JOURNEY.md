# QA Report: Before the Journey

21 Dec 2026 · production build (`next start`) · Chromium via Playwright with touch emulation · `docs/qa-journey.js`
Viewports: 360×740, 390×844, 430×932, 1280×800. **39 of 39 checks pass in each.**

| Acceptance criterion | Result |
|---|---|
| 1. Enter without registering | Pass |
| 2. Select either journey, switch at any time | Pass |
| 3. Select a journal category (3 + 4) | Pass |
| 4. Write and save an entry | Pass, unsaved writing also survives a reload |
| 5. Revisit entries on the same browser | Pass, plus edit and delete |
| 6. Four designs from one reflection | Pass |
| 7. Preview all four | Pass |
| 8. Edit text before export | Pass, over-long text blocks instead of being cut |
| 9. Download 1080 × 1920 PNG | Pass (about 3.6–4.7 MB per file) |
| 10. Relax Baitullah attribution | Pass, visual check on all four |
| 11. Common mobile sizes | Pass in emulation: no sideways scroll, tap targets ≥ 44 px |
| 12. Private content not publicly accessible | Pass: test text appeared in no network request; no third-party requests |
| 13. Local storage limits explained | Pass: writing screen, history and `/before-the-journey/privasi` |

Also checked: share passes a PNG file to the share sheet and falls back to download; blocked storage is reported and Story still works; visual check of emoji, Arabic script, a 60-letter word and 24 short lines.

## Not tested yet

- Real iPhone Safari, Android Chrome and the Instagram in-app browser: download, share sheet, on-screen keyboard. The share sheet was simulated.
- Analytics events arriving in Vercel. Custom events need a Pro plan.
- Usability with real users.

## Before public launch

1. Day 1–4 SVG files were not supplied. The four designs follow the reference images.
2. Ustadz review of prompts that mention worship and prayer.
3. UU PDP review of `/before-the-journey/privasi`.
4. Relax links point to Instagram until dedicated content pages exist.
