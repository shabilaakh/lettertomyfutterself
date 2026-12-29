# QA Report · 30 December 2026

Production build, Chrome through Playwright: 390 (ID), 360 (EN), 820 (ID), 1280 (EN) px wide.

| Area | Checked | Result |
|---|---|---|
| Journey | All 12 questions, required message, previous/next, browser back | Pass |
| Session | Resume at the same question, edits survive reload, start-new confirmation, clear data, damaged session | Pass |
| Language | Switching keeps answers; an edited letter is not changed | Pass |
| Engine | All 8 themes reached as dominant, same result in both languages | Pass |
| Unlock step | Required fields, failed save stays locked, only contact details sent, nothing kept in the browser | Pass (simulated Sheet) |
| Letter | Preview hides the rest; free text exact, blank answer skipped, special characters and emoji | Pass |
| DOCX | Final edits included; all other template parts byte-identical | Pass |
| PNG | 1080 × 1920; all 8 themes, both cards, four designs, both languages generated | Pass |
| ICS | 1 January 2028, 09:00 Asia/Jakarta, selected language | Pass (file content) |
| Privacy | No answers in any request, no third-party requests, storage cleared on finish | Pass |
| Layout | No horizontal overflow, controls at least 44 px high, no console errors | Pass |

## Not tested yet

- Arabic words and vowel marks: need a check by an Arabic speaker.
- Saving to the real Google Sheet: the Apps Script is not deployed yet.
- Safari and real phones: downloads, share sheet, Instagram in-app browser.
- Opening the letter in Microsoft Word and Google Docs. LibreOffice opens it and shows the text, but does not draw the letterhead artwork, and it does the same with the untouched template.
- Importing the calendar file into Google Calendar, Apple Calendar and Outlook.
