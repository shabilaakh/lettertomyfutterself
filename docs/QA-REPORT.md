# QA Report — A Letter to My Future Self (Card Only MVP)

Date: 21 Dec 2026 · Build: Next.js 16.5.3 production build · Browser: Chrome (Playwright, mobile emulation with touch)
Viewports: 360×740, 390×844, 430×932 (mobile), 1280×800 (desktop)

## Automated checks (all four viewports)

| Check | Result |
|---|---|
| All 7 screens render and connect in order | Pass |
| No horizontal scroll on any screen | Pass |
| Preview disabled while letter is empty | Pass |
| Letter capped at 2,000 characters, counter shown | Pass |
| Line breaks preserved in preview (`pre-wrap`) | Pass |
| Edit returns to editor with text intact | Pass |
| Consent checkbox not preselected; Create My Card disabled until checked | Pass |
| Option B shown as unavailable, not selectable | Pass |
| Card exported as PNG, exactly 1080 × 1920 | Pass |
| Card contains no letter text (letter is not an input to the renderer) | Pass (by design + visual check) |
| Optional initials render on the card | Pass |
| Download triggers a file | Pass |
| Share falls back to download with a message when Web Share with files is unavailable | Pass |
| Browser back button moves to the previous step | Pass |
| Tagline hidden (decision 21 Dec) | Pass |
| Letter text in any network request (URL or body) | None found |
| Requests to third-party origins | None |
| localStorage / sessionStorage / cookies after full flow | Empty |
| Console errors | Only `/_vercel/insights/script.js` 404 locally (served by Vercel in production) |
| Touch targets ≥ 44 px | Pass, except the inline "Baca selengkapnya" link (27 px; the consent checkbox sits in a 44 px+ label) |
| Lint and TypeScript | Pass |

## Not yet tested (needs real devices)

- iPhone Safari and the Instagram in-app browser: download behavior (iOS may open the image instead of saving; the card preview supports long-press → Save), Web Share with files.
- Android Chrome share sheet to Instagram Story.
- On-screen keyboard behavior while writing (sticky Preview button).
- Vercel Analytics events arriving in the dashboard (custom events require Pro).

## Open items before public launch

1. Ustadz review of religious lines: card ("May Allah guide every step towards what is good.") and completion ("Semoga Allah membimbing setiap langkah kita menuju kebaikan dan meneguhkan kita di atasnya.").
2. Logo descriptor "umrah & hajj" vs PPIU license; full logo not used until resolved.
3. Official pattern asset (file is 16 MB; needs a web export ≤ 1 MB).
4. PDP review of the `/privasi` disclosure.
5. Final destination for "Return to Relax Baitullah".
