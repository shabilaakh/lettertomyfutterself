# A Letter to My Future Self · Relax Baitullah

Bilingual (ID/EN) reflection microsite in **Tawakkul Edition**: 4 stages, 12 questions, a rule-based reflection, an editable letter (.pdf), two PNG cards and a calendar reminder. Brief: `docs/HANDOVER.md`. Next.js 16, TypeScript, Tailwind 4. No database or login.

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start
```

| Variable | Effect |
|---|---|
| `LEADS_WEBHOOK_URL` | Apps Script web app URL that writes to the Google Sheet. Server only. |
| `NEXT_PUBLIC_DRAFT` | Optional. Production is public by default (`false`); previews are drafts (`true`): not indexed, and the contact step works without the Sheet |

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
| `src/lib/pdf.ts` | Sets the letter on `public/templates/letterhead.pdf` |
| `src/lib/cardContent.ts` | The only data a card may show, share and personal |
| `src/lib/card.ts`, `ics.ts` | Three PNG card designs, calendar file |
| `src/lib/config.ts` | Channels and `SITE_ADDRESS`, the address behind "Copy link" |
| `src/components/Experience.tsx`, `screens.tsx` | State and navigation, screens |
| `src/components/archive/parts.tsx`, `src/app/materials.css` | Approved Tawakkul components and materials |

## Reflection engine

Each choice gives 2 points to its main theme and 1 to a theme it also touches. The highest total is dominant; one or two more are shown (the third needs at least 2 points). Ties go to the theme scored by the latest question, then the fixed `THEME_ORDER`. The same answers always give the same result in both languages. Questions with `pick` accept up to two or three answers, which share the question's weight. Free text is never analysed: it is quoted in the letter exactly as typed.

## Session and privacy

- One `localStorage` key, `relax.reflection.v1`, saved on every change, no expiry. It is removed by Clear data, replaced by Start new, and removed when the participant confirms Finish. After Finish, outputs stay in memory until the page closes.
- An edited letter is never overwritten. If answers or language change later, the participant is told and may rebuild it.
- Contact details go to the Google Sheet and are never kept in the browser; only an "unlocked" flag is.
- Letter and cards are made on the device and stay in this browser until the participant clears them. The reminder (Google Calendar link or `/pengingat/<lang>.ics`) is the same for everyone. The Content-Security-Policy allows only this site's own origin.
- The share card receives only one "hold on to" line, the reminder line, the date and, if switched on, the name.
- Analytics: page views (with the fixed card-link tag, if present) plus six events without properties (`reflection_started`, `reflection_completed`, `letter_unlocked`, `letter_downloaded`, `share_card_downloaded`, `personal_card_downloaded`). Custom events need a Vercel plan that includes them.

## Letter template

The letterhead is drawn from `docs/letterhead/kop-surat-final.docx`. To change it, replace that file and run `python3 docs/letterhead/build.py`.

## Tests

`python3 docs/qa_flow.py`, `qa_themes.py`, `qa_copy.py` and `qa_cards.py` against `LEADS_WEBHOOK_URL=http://localhost:3199 npx next start -p 3100` (the flow test plays the Sheet). Results: `docs/QA-REPORT.md`.

Copy may use `{name}`; `dictFor()` in `src/lib/i18n.ts` fills it in everywhere.
