# QA Report · 31 December 2026

Production build, Chrome through Playwright: 390 (ID), 360 (EN), 820 (ID), 1280 (EN) px wide.

| Area | Checked | Result |
|---|---|---|
| Journey | All 12 questions, required message, previous/next, browser back | Pass |
| Session | Resume at the same question, edits survive reload, start-new confirmation, clear data, damaged session | Pass |
| Language | Switching keeps answers; an edited letter is not changed | Pass |
| Engine | All 8 themes reached as dominant, same result in both languages | Pass |
| Unlock step | Required fields, failed save stays locked, only contact details sent, nothing kept in the browser | Pass (simulated Sheet) |
| Letter | Preview hides the rest; free text exact, blank answer skipped, special characters and emoji | Pass |
| PDF | Final edits included, letterhead present, emoji, Arabic and multi-page letters | Pass |
| PNG | 1080 × 1920; all 8 themes, both cards, three designs, both languages generated | Pass |
| Share card | 42 answer pairs × 3 designs × 2 languages: exact text, minimum sizes, safe area, name switch, long names, only allowed data | Pass |
| Several answers | Limits, order, keyboard, shared weights, letters with 1 to 3 answers, sessions from the previous version | Pass |
| ICS | 1 January 2028, 09:00 Asia/Jakarta, selected language | Pass (file content) |
| Privacy | No answers in any request, no third-party requests, storage cleared on request | Pass |
| Layout | No horizontal overflow, controls at least 44 px high, no console errors | Pass |

## Not tested yet

- `lettertomyfutureself.relaxbaitullah.com`: must be live and keep the UTM tag for "Copy link". Share cards need the site link in the Instagram bio.
- English card lines and letter sentences for several answers: need the owner's approval.
- Saving to the real Google Sheet: the Apps Script is not deployed yet.
- Safari and real phones: downloads, share sheet, Instagram in-app browser.
- Opening the letter PDF on real iPhones and Android phones.
- Saving the reminder on a real iPhone and Android phone, also from the Instagram browser.
