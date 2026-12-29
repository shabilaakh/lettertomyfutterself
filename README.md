# Diriku Hari Ini, Diriku yang Akan Datang · Relax Baitullah

Bilingual (ID/EN) reflection microsite in **Tawakkul Edition**: 4 stages, 12 questions, a rule-based reflection, an editable letter (.docx), two PNG cards and a calendar reminder. Brief: `docs/HANDOVER-v2.md`. Next.js 16, TypeScript, Tailwind 4. No database, login or environment variable is required.

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start
```

`NEXT_PUBLIC_DRAFT=false` removes the draft strip and allows search indexing.

## Where things live

| Path | Contains |
|---|---|
| `src/i18n/id.json`, `en.json` | All copy, including the sentence each answer adds to the letter. A key missing from `en.json` fails the build. |
| `src/lib/engine.ts` | Question IDs, answer weights, scoring, tie rule |
| `src/lib/letter.ts` | Letter assembly |
| `src/lib/session.ts` | Browser storage |
| `src/lib/docx.ts` | Fills `public/templates/relax-letter-template.docx` |
| `src/lib/card.ts`, `ics.ts` | PNG cards, calendar file |
| `src/components/Experience.tsx`, `screens.tsx` | State and navigation, screens |
| `src/components/archive/parts.tsx`, `src/app/materials.css` | Approved Tawakkul components and materials |

## Reflection engine

Each choice gives 2 points to its main theme and 1 to a theme it also touches. The highest total is dominant; one or two more are shown (the third needs at least 2 points). Ties go to the theme scored by the latest question, then the fixed `THEME_ORDER`. The same answers always give the same result in both languages. Free text is never analysed: it is quoted in the letter exactly as typed.

## Session and privacy

- One `localStorage` key, `relax.reflection.v1`, saved on every change, no expiry. It is removed by Clear data, replaced by Start new, and removed when the participant confirms Finish. After Finish, outputs stay in memory until the page closes.
- An edited letter is never overwritten. If answers or language change later, the participant is told and may rebuild it.
- Letter, cards and calendar file are made on the device. The Content-Security-Policy allows only this site's own origin.
- Analytics: page views plus five events without properties (`reflection_started`, `reflection_completed`, `letter_downloaded`, `share_card_downloaded`, `personal_card_downloaded`). Custom events need a Vercel plan that includes them.

## Letter template

The template is "Kop Surat Final.docx". Only the document body is filled; header, footer, logo, margins and embedded fonts are untouched. To use another template, replace the file under the same name.

## Tests

`python3 docs/qa_flow.py` and `python3 docs/qa_themes.py` against `npx next start -p 3100`. Results: `docs/QA-REPORT.md`.
