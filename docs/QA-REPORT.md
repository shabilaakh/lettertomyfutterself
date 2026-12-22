# QA Report — A Letter to My Future Self (handoff v2, visual v3)

Date: 22 Dec 2026 (re-run after the Before the Journey restyle) · Next.js 16.5.3 production build · Chrome via Playwright (mobile emulation with touch)
Looks: Sakinah Edition (journal) and Tawakkul Edition (archive), each run separately · Viewports: 360×740, 390×844, 430×932, 1280×800 · Script: `docs/qa-script.js`

## Automated checks (all four viewports)

| Check | Result |
|---|---|
| Welcome → Reflection → Editor → Preview → Card → Reminder → Completion | Pass |
| No horizontal scroll | Pass |
| Interactive elements ≥ 44 px tall | Pass |
| Preview disabled while the letter is empty | Pass |
| Edit returns to the editor with text intact | Pass |
| Copy Letter puts the letter on the clipboard | Pass (verified on desktop; clipboard read is blocked in mobile emulation) |
| Download Letter (.txt) contains the letter | Pass (Preview and Completion) |
| Card PNG is exactly 1080 × 1920 | Pass |
| Card contains no letter text | Pass (letter is not an input to the renderer; visual check) |
| Share falls back to download when Web Share with files is unavailable | Pass |
| `.ics`: 1 Jan 2028 09:00–09:15 floating time, title, description, VALARM at event time, no letter | Pass |
| Browser back moves to the previous step | Pass |
| Letter text in any network request (URL or body) | None |
| Requests to third-party origins | None |
| localStorage / sessionStorage / cookies after full flow | Empty |
| Console errors | None (besides `/_vercel/insights` locally) |
| Lint and TypeScript | Pass |

## Needs real devices (not yet tested)

- iPhone Safari and Instagram in-app browser: card download (may open the image; long-press fallback shown), Web Share with files, `.ics` opening in Calendar.
- Android Chrome: `.ics` opening in Google Calendar, share sheet to Instagram Story.
- Writing comfort with the on-screen keyboard open.

## Open items before public launch

1. Ustadz review: "May Allah guide every step towards what is good." (card, completion).
2. Logo descriptor "umrah & hajj" vs PPIU licence; horizontal logo not used until corrected.
3. UU PDP review of `/privasi`.
4. Vercel custom analytics events need a Pro plan (page views work on Hobby).
