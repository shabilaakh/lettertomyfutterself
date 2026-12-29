# A Letter to My Future Self · Relax Baitullah

Bilingual (ID/EN) reflection microsite in **Tawakkul Edition**: 4 stages, 12 questions, a rule-based reflection, an editable letter (.docx), two PNG cards and a calendar reminder. Brief: `docs/HANDOVER.md`. Next.js 16, TypeScript, Tailwind 4. No database or login.

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start
```

| Variable | Effect |
|---|---|
| `LEADS_WEBHOOK_URL` | Apps Script web app URL that writes to the Google Sheet. Server only. |
| `NEXT_PUBLIC_DRAFT` | `false` removes the draft strip and allows search indexing |

Without `LEADS_WEBHOOK_URL`, a draft build lets you through the unlock step and says nothing was saved; a public build keeps the letter locked. **Set it before going public.**

## Google Sheets

Paste `integrations/google-sheets.gs` into the Sheet (Extensions > Apps Script), deploy as a web app (execute as you, access: anyone), and store the `/exec` URL in Vercel. The site posts to `/api/lead`, which validates and forwards only name, email, phone, language and marketing consent. The same email updates its row.

## Where things live

| Path | Contains |
|---|---|
| `src/i18n/id.json`, `en.json` | All copy, including the sentence each answer adds to the letter. A key missing from `en.json` fails the build. |
| `src/lib/engine.ts` | Question IDs, answer weights, scoring, tie rule |
| `src/lib/letter.ts` | Letter assembly |
| `src/lib/session.ts` | Browser storage |
| `src/lib/docx.ts` | Fills `public/templates/relax-letter-template.docx` |
| `src/lib/card.ts`, `ics.ts` | Four PNG card designs, calendar file |
| `public/cards/` | Arabic word artwork per theme and the silk background |
| `src/components/Experience.tsx`, `screens.tsx` | State and navigation, screens |
| `src/components/archive/parts.tsx`, `src/app/materials.css` | Approved Tawakkul components and materials |

## Reflection engine

Each choice gives 2 points to its main theme and 1 to a theme it also touches. The highest total is dominant; one or two more are shown (the third needs at least 2 points). Ties go to the theme scored by the latest question, then the fixed `THEME_ORDER`. The same answers always give the same result in both languages. Free text is never analysed: it is quoted in the letter exactly as typed.

## Session and privacy

- One `localStorage` key, `relax.reflection.v1`, saved on every change, no expiry. It is removed by Clear data, replaced by Start new, and removed when the participant confirms Finish. After Finish, outputs stay in memory until the page closes.
- An edited letter is never overwritten. If answers or language change later, the participant is told and may rebuild it.
- Contact details go to the Google Sheet and are never kept in the browser; only an "unlocked" flag is.
- Letter, cards and calendar file are made on the device. The Content-Security-Policy allows only this site's own origin.
- Analytics: page views plus six events without properties (`reflection_started`, `reflection_completed`, `letter_unlocked`, `letter_downloaded`, `share_card_downloaded`, `personal_card_downloaded`). Custom events need a Vercel plan that includes them.

## Letter template

The template is "Kop Surat Final.docx". Only the document body is filled; header, footer, logo, margins and embedded fonts are untouched. To use another template, replace the file under the same name.

## Tests

`python3 docs/qa_flow.py` and `python3 docs/qa_themes.py` against `LEADS_WEBHOOK_URL=http://localhost:3199 npx next start -p 3100` (the flow test plays the Sheet). Results: `docs/QA-REPORT.md`.

Copy may use `{name}`; `dictFor()` in `src/lib/i18n.ts` fills it in everywhere.
