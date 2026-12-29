# FINAL DEVELOPER HANDOVER
# A LETTER TO MY FUTURE SELF

**Brand:** Relax Baitullah  
**Campaign:** Before the Journey  
**Product Experience / Campaign Name:** A Letter to My Future Self (used in both languages)  
**Project Type:** Interactive Reflection Microsite  
**Language:** Bahasa Indonesia & English  
**Development Status:** Ready for Development  
**Design Status:** FINAL. Tawakkul Edition only  
**Document Version:** 3.0, 30 December 2026

---

# 01. PROJECT OVERVIEW

## 1.1 Background

"A Letter to My Future Self" merupakan pengalaman refleksi digital yang mengajak pengguna berhenti sejenak, melihat kembali perjalanan hidupnya, mengenali hal-hal yang sedang mereka bawa, mempertahankan nilai yang berarti, dan menuliskan harapan untuk masa depan.

Pengalaman ini menggunakan pendekatan *A Letter to My Future Self*.

Pengguna tidak langsung diminta menulis surat. Mereka terlebih dahulu melalui serangkaian pertanyaan reflektif yang membantu mereka memahami pengalaman, perasaan, nilai, dan harapan mereka.

Setelah menyelesaikan refleksi, pengguna memperoleh:
- Gambaran refleksi personal.
- Satu langkah sederhana yang dapat dilakukan hari ini.
- Surat untuk diri sendiri di masa depan.
- Kartu refleksi digital yang dapat diunduh dan dibagikan.
- Pengingat untuk membaca kembali surat pada 1 Januari 2028.

## 1.2 Main Objective

Membangun microsite interaktif yang:
1. Memberikan pengalaman refleksi personal.
2. Mengubah jawaban pengguna menjadi hasil refleksi yang relevan.
3. Menghasilkan surat personal berdasarkan jawaban pengguna.
4. Memungkinkan pengguna mengedit dan mengunduh surat.
5. Memberikan output visual yang dapat disimpan atau dibagikan.
6. Mendukung dua bahasa.
7. Memungkinkan pengguna melanjutkan sesi tanpa kehilangan jawaban.

## 1.3 Product Principles

Produk harus terasa:
- Personal.
- Thoughtful.
- Calm.
- Human.
- Intuitive.
- Emotionally meaningful.

Produk ini bukan:
- Personality test.
- Psychological diagnosis.
- Religious assessment.
- Generic motivational quiz.

Jangan memberikan kesan bahwa sistem dapat mengetahui keseluruhan kepribadian, kondisi mental, atau tingkat keimanan seseorang hanya dari jawaban yang diberikan.

---

# 02. DESIGN IMPLEMENTATION

## 2.1 Existing Design Status

The visual design has been completed by the project owner. **Tawakkul Edition is the only approved UI direction.** Sakinah, Syukur, and Awal Baru are out of scope, and the edition picker is removed.

The following are FINAL and PROVIDED:
- UI screen designs, layout, and composition.
- Typography, font selection, and color palette.
- Visual hierarchy, buttons, and interface components.
- Illustrations and graphic elements.
- Digital card design.

No additional brand exploration, visual research, or UI design development is required.

## 2.2 Developer Responsibilities

1. Implement all provided screens as responsive web pages.
2. Reproduce the approved layout and visual hierarchy.
3. Apply the supplied fonts and colors.
4. Integrate all provided visual assets.
5. Implement interactive components, form inputs, and answer selection.
6. Build navigation between screens and progress indicators.
7. Implement bilingual functionality.
8. Implement reflection logic and session persistence.
9. Implement document and image downloads.
10. Ensure responsive behavior across devices.

## 2.3 Design Restrictions

Developer must not:
- Create a new visual concept or design system.
- Propose alternative brand directions or conduct additional brand research.
- Change the supplied fonts or colors.
- Redesign existing components or replace approved assets.
- Add unnecessary visual elements.
- Independently rewrite approved Indonesian copy.
- Change the user journey without approval.

If a design element cannot be implemented technically, communicate the limitation and obtain approval before changing it.

## 2.4 Tawakkul Edition Reference

Values below are taken from the existing Tawakkul Edition build and are the implementation reference.

| Element | Specification |
|---|---|
| Background | Dark purple desk #1B0F36, fine grain, soft purple glow |
| Primary text on dark | Warm Ivory #F6F2EE |
| Accent | Champagne Gold #CEB498, one main accent per screen |
| Italic accent text | Light Champagne #F5DBB7 |
| Folder / letter sheet | #ECE6E1 / #FCF8F3 |
| Text on folder | Dark purple #34225E, Deep Royal Purple #4D3E75 |
| Headings and body | Hanken Grotesk, first words muted, remaining words bright |
| Accent text and question text | Newsreader |
| Brand name | Marcellus, brand name only |
| Components | Archive folder, paper clip, binder clip, ink postmark, frosted glass panel, gold arrow button |

Note: version 1.0 specified Newsreader for headings. The final Tawakkul design uses Hanken Grotesk for headings, so the Tawakkul design applies.

### Scale and margins

- Content column: maximum 544 px, with 32 px side margins on mobile.
- Folder padding: 28 px. Main title: 34 to 46 px. Screen titles: 26 to 38 px. Body text: 14 to 15 px.
- Interactive elements: at least 44 px high.

## 2.5 Responsive Implementation

Adapt the design for mobile, tablet, and desktop. Preserve the original visual direction, composition, typography, and hierarchy as closely as possible. Where a screen needs adjustment, prioritize usability without introducing a new design concept.

## 2.6 Reference Materials

The project owner provides only:
1. Final UI design files (Tawakkul Edition).
2. Existing visual assets.
3. Approved content and copywriting.
4. Relax document template for the generated letter.
5. Existing functional HTML prototype (functional reference only).

The brand book is not a handover document. The visual specifications are already established in the supplied design.

---

# 03. BILINGUAL EXPERIENCE

## 3.1 Language Options

The microsite must support:

1. Bahasa Indonesia.
2. English.

Provide a language selector on the landing page.

The user selects their preferred language before starting the reflection experience.

## 3.2 Indonesian Copy

The Indonesian copy has already been prepared and approved by the project owner.

Developer must use the supplied copy as the source of truth.

Do not independently rewrite or replace the Indonesian content.

## 3.3 English Adaptation

The English version must be adapted from the approved Indonesian copy.

Requirements:
- Natural English.
- Preserve original meaning.
- Preserve emotional intention.
- Maintain equivalent emotional depth.
- Avoid literal, robotic translation.
- Avoid unnecessarily formal language.

The English version is a localization of the same experience, not a separate product.

## 3.4 Localization Coverage

Both languages must cover:
- Landing page.
- Opening screen.
- All four reflection stages.
- All 12 questions.
- Multiple-choice answers.
- Input placeholders.
- Navigation.
- Progress indicators.
- Reflection results.
- Action recommendations.
- Generated letter.
- Letter editor.
- Card content.
- Download buttons.
- Calendar reminder.
- Error messages.
- Success messages.
- Privacy information.

## 3.5 Language Switching

If users change language during an unfinished session:
- Preserve all existing answers.
- Preserve free-text responses exactly as entered.
- Display equivalent questions and answer options in the new language.
- Update the interface language.
- Generate results and documents in the selected language.

Do not automatically translate or overwrite the user's own written responses.

## 3.6 Technical Localization Structure

Use centralized i18n architecture.

Suggested structure:

- `id.json`
- `en.json`

Keep:
- Question IDs.
- Answer IDs.
- Reflection theme IDs.
- Scoring logic.

Independent of the display language.

Use one shared application codebase.

---

# 04. USER JOURNEY

The application must follow this sequence:

1. Landing Page.
2. Language Selection.
3. Opening Screen.
4. Name Step (required, up to 30 characters; a nickname is fine).
5. Reflection Stage 1.
6. Reflection Stage 2.
7. Reflection Stage 3.
8. Reflection Stage 4.
9. Reflection Processing.
10. Personalized Reflection Result.
11. Letter Preview (opening paragraphs only).
12. Unlock Step: email, phone number, and Instagram follow.
13. Full Letter: editing, Word download, and calendar reminder.
14. Digital Card Type Selection and download (Share Card or Personal Reflection Card).
15. Completion Screen, with all downloads still available and one-tap links to Instagram, WhatsApp, website, and email.

**Personalization:** the name appears in the stage label, processing, result, letter greeting ("Dear X,") and signature, unlock step, cards, reminder, completion, and the welcome-back message. All copy uses a `{name}` placeholder in both languages.

The visual design of each screen must follow the supplied UI/UX reference.

---

# 05. LANDING PAGE

## 5.1 Main Title

**A LETTER TO MY FUTURE SELF** (same title in both languages)

*Percakapan kecil dengan diri sendiri.* / *A small conversation with yourself.*

Header: Before the Journey logo on the left, Relax Baitullah logo on the right, both small and equally wide.

Background motif: the official Relax calligraphy in soft lavender at about 5% opacity.

## 5.2 Main CTA

Indonesian:
- Mulai Refleksi.

English:
- Begin Reflection.

## 5.3 Language Selector

Display:
- Bahasa Indonesia.
- English.

## 5.4 Existing Session Detection

When a user returns to the microsite and an unfinished reflection session exists, show:

**Bahasa Indonesia**
- Lanjutkan Refleksi.
- Mulai Refleksi Baru.

**English**
- Continue Reflection.
- Start a New Reflection.

Do not automatically overwrite an existing session when the user opens the landing page.

---

# 06. OPENING SCREEN

## Bahasa Indonesia

**SEBUAH JEDA UNTUK DIRIMU SENDIRI**

Sebelum melangkah lebih jauh, mari berhenti sejenak.

Ingat kembali hal-hal yang telah kamu lalui. Perjalanan yang membentukmu, hal-hal yang diam-diam kamu perjuangkan, dan harapan yang masih kamu simpan.

Tidak ada jawaban benar atau salah. Tidak ada penilaian tentang seberapa jauh kamu sudah melangkah.

Ini bukan tentang menjadi orang lain.

Ini tentang mengenali dirimu sendiri, hari ini.

CTA: Sudah siap memulai?

## English

Use a natural adaptation of the approved Indonesian copy.

Maintain the same tone and intention.

---

# 07. REFLECTION JOURNEY

The reflection journey consists of four stages and 12 questions.

## 7.1 General Interaction Requirements

Each stage must contain:
- Stage title.
- Short description.
- Progress shown as a journey map: one winding road, twelve steps, an eight-pointed star at each of the four stages, and the letter as the destination. No "1/12" counter on screen; screen readers still hear the position.
- Questions.
- Multiple-choice options.
- Open-ended text inputs where applicable.
- Previous button.
- Next button.

Interaction requirements:
- Users can select one option for each multiple-choice question unless specified otherwise in the approved design.
- Users can enter free-text responses.
- Answers are automatically saved.
- Navigation between stages must not erase answers.
- Users can return to previous stages.
- Language switching must not erase answers.
- Required-field validation should be clear and non-intrusive.

## 7.2 Stage 1 — Menengok Kembali

**Description:** Peristiwa yang membentuk dirimu.

**Q1.** Ketika mengingat perjalananmu belakangan ini, momen apa yang paling membekas?

Options:
- Pengalaman yang mengubah cara pandangku terhadap kehidupan.
- Masa sulit yang berhasil aku lewati.
- Momen ketika aku benar-benar merasa bahagia.
- Seseorang yang memberikan arti dalam hidupku.
- Keputusan yang membutuhkan keberanian.
- Sesuatu yang tidak pernah aku bayangkan sebelumnya.

**Q2.** Apa yang kamu pelajari tentang dirimu dari pengalaman tersebut?

Options:
- Ternyata aku lebih kuat dari yang kukira.
- Aku perlu belajar mengikhlaskan.
- Aku tidak harus memahami semuanya sekarang.
- Aku berhak memperlakukan diriku dengan lebih baik.
- Aku selalu punya kesempatan untuk memulai kembali.
- Aku masih mencoba memahami semuanya.

**Q3.** Jika perjalananmu selama ini memiliki sebuah judul, apa judul yang akan kamu berikan?

Input: Open-ended text.

## 7.3 Stage 2 — Mengakui

**Description:** Hal-hal yang selama ini kamu bawa.

**Q1.** Apa yang paling banyak memenuhi pikiranmu akhir-akhir ini?

Options:
- Ketidakpastian tentang masa depan.
- Ekspektasi diri sendiri dan orang lain.
- Hubungan dengan orang-orang di sekitarku.
- Pekerjaan, karier, dan pencapaian.
- Mencari arah dan tujuan hidup.
- Belajar berdamai dengan diri sendiri.

**Q2.** Hal apa yang sebenarnya layak kamu apresiasi dari dirimu sendiri?

Options:
- Tetap berusaha meskipun keadaan tidak mudah.
- Mencoba kembali setelah mengalami kekecewaan.
- Tetap hadir untuk orang-orang yang kusayangi.
- Berani mengambil keputusan sulit.
- Belajar menerima hal-hal di luar kendaliku.
- Bertahan dan menjalani hari demi hari.

**Q3.** Jika kamu bisa mengatakan sesuatu kepada dirimu yang pernah melewati masa tersulit, apa yang ingin kamu katakan?

Input: Open-ended text.

## 7.4 Stage 3 — Mempertahankan

**Description:** Hal-hal yang ingin tetap kamu jaga.

**Q1.** Dari semua hal yang telah kamu lalui, bagian mana dari dirimu yang tidak ingin kamu kehilangan?

Options:
- Kebaikan hatiku.
- Rasa ingin tahuku.
- Keberanianku.
- Keimananku.
- Kepedulianku terhadap orang lain.
- Kemampuanku untuk memulai kembali.
- Kemampuanku melihat kebaikan dalam hal-hal sederhana.

**Q2.** Apa yang paling berarti dalam cara kamu ingin menjalani kehidupan?

Options:
- Hidup dengan tujuan yang jelas.
- Memiliki hubungan yang bermakna.
- Terus bertumbuh menjadi pribadi yang lebih baik.
- Memiliki kebebasan menentukan jalan hidup.
- Menjaga kedekatan dengan Allah.
- Memberikan manfaat bagi orang lain.
- Menemukan ketenangan dalam keseharian.

**Q3.** Apa satu hal yang ingin kamu ingat tentang dirimu hari ini, ketika suatu saat membaca surat ini kembali?

Input: Open-ended text.

## 7.5 Stage 4 — Menatap ke Depan

**Description:** Harapan yang ingin kamu bawa.

**Q1.** Apa yang diam-diam kamu harapkan untuk babak kehidupan berikutnya?

Options:
- Kesempatan untuk memulai kembali.
- Hubungan yang lebih bermakna.
- Pertumbuhan dalam karier.
- Lebih banyak waktu bersama orang-orang tersayang.
- Hubungan yang lebih baik dengan diri sendiri.
- Kedekatan yang lebih kuat dengan Allah.
- Keberanian untuk mewujudkan sesuatu yang selama ini tertunda.

**Q2.** Apa sesuatu yang belum bisa kamu kendalikan, tetapi sedang kamu pelajari untuk menerimanya?

Input: Open-ended text.

**Q3.** Ketika kehidupan tidak berjalan sesuai rencana, apa yang ingin kamu ingatkan kepada dirimu sendiri?

Options:
- Aku tidak harus terburu-buru menjalani hidup.
- Aku hanya perlu berusaha sebaik mungkin dan menyerahkan hasilnya kepada Allah.
- Hambatan tidak menghapus kemajuan yang sudah aku capai.
- Aku selalu punya kesempatan untuk memulai kembali.
- Tidak mengetahui jawabannya bukan berarti aku tersesat.
- Selalu ada kebaikan yang bisa ditemukan dalam setiap perjalanan.

All questions and options must also be implemented in English.

---

# 08. SESSION PERSISTENCE & RESUME

**Decision: Option C — Saved until the user deletes the data or completes the reflection.**

This is a core feature.

## 8.1 Automatic Saving

Automatically save:
- Selected multiple-choice answers.
- Open-ended responses.
- Current stage.
- Current question/progress.
- Selected language.
- Generated reflection result.
- Generated letter.
- User-edited letter.
- Selected card type.

Save changes as the user progresses.

Do not require the user to click a Save button.

## 8.2 Storage Architecture

Recommended:
- IndexedDB or local storage.

Use local browser storage only for the MVP.

Reflection answers and letter content must not be sent to external servers.

## 8.3 Returning Users

When the user returns:

If an unfinished session exists, show:

**Lanjutkan Refleksi**

Continue from the last saved stage.

Also show:

**Mulai Refleksi Baru**

Starting a new reflection must require confirmation because it will replace the existing saved session.

## 8.4 Data Retention

Saved answers remain available:
- Until the user manually deletes them.
- Or until the user completes the reflection and the saved session is cleared according to the agreed completion behavior.

Do not automatically delete incomplete sessions after 7 or 30 days.

## 8.5 Completion Behavior

After the user completes the experience:
- Preserve the generated letter and final outputs during the completion experience.
- Clearly inform users that they should download their letter and card.
- Do not immediately erase the session before the user has access to their outputs.
- Once the user confirms completion, the temporary session can be cleared according to the agreed flow.

## 8.6 Privacy Notice

Display a clear statement:

"Jawaban refleksimu disimpan di browser pada perangkat yang kamu gunakan. Jawaban tidak dikirim ke server. Jika kamu menghapus data browser atau menggunakan perangkat lain, sesi yang tersimpan mungkin tidak dapat diakses."

Provide equivalent English copy.

---

# 09. STRUCTURED REFLECTION ENGINE

## 9.1 Implementation Approach

Use a structured, rule-based reflection engine.

Do not use an uncontrolled generative AI process to determine a user's personality.

The engine must generate consistent results from structured answers.

## 9.2 Reflection Themes

Use these eight themes:

| ID | Reflection Theme |
|---|---|
| direction | Sedang Mencari Arah |
| resilience | Belajar Memulai Kembali |
| acceptance | Belajar Menerima |
| connection | Menjaga Hal yang Berarti |
| growth | Bertumbuh dengan Tujuan |
| spirituality | Menguatkan Hubungan dengan Allah |
| selfcare | Belajar Memperhatikan Diri |
| gratitude | Menemukan Makna dalam Hal Sederhana |

Each theme must have:
- Indonesian title.
- English title.
- Indonesian explanation.
- English explanation.
- Associated answer tags.
- Relevant action recommendation.
- Optional reflection sentence for the share card.

## 9.3 Answer Mapping

Every answer option must have:
- Unique question ID.
- Unique answer ID.
- One or more predefined theme tags.
- Optional weight.

Example:

```json
{
  "questionId": "stage4_q3",
  "answerId": "surrender_outcome",
  "tags": ["acceptance", "spirituality"],
  "weight": {
    "acceptance": 1,
    "spirituality": 1
  }
}
```

This is an implementation example. Developer must map every actual answer option.

## 9.4 Scoring

Use a consistent scoring system.

Suggested logic:
1. Collect theme scores from selected answers.
2. Sum the weights.
3. Identify the dominant theme.
4. Identify one or two secondary themes.
5. Select a relevant action recommendation.
6. Generate the result using the selected language.

Avoid arbitrary random results.

Handle ties with a predefined deterministic rule.

Free-text answers should be preserved and used in the letter. Do not pretend that the system has semantically analyzed them if no such capability exists.

## 9.5 Reflection Result Structure

Display:

**Gambaran Dirimu**

Two or three relevant reflection themes with short explanations.

**Satu Langkah Hari Ini**

One practical recommendation based on the dominant theme.

Include a clarification that the output is a reflection based on the answers provided, not a psychological diagnosis or definitive personality assessment.

## 9.6 Example Action Mapping

**direction**

Tuliskan tiga hal yang penting bagimu, lalu pilih satu yang ingin kamu perhatikan hari ini.

**resilience**

Pilih satu hal yang tertunda dan mulai kerjakan selama 15 menit.

**acceptance**

Pisahkan hal yang masih bisa kamu upayakan dari hal yang perlu kamu terima dan serahkan kepada Allah.

**connection**

Hubungi seseorang yang berarti dan sampaikan apresiasimu.

**growth**

Pilih satu prioritas kecil yang bisa kamu kerjakan hari ini.

**spirituality**

Luangkan waktu membaca Al-Qur'an dan memahami satu ayat melalui tafsir yang tepercaya.

**selfcare**

Berhenti sejenak, kenali kebutuhanmu hari ini, dan pilih satu tindakan sederhana yang baik untuk dirimu.

**gratitude**

Tuliskan tiga hal sederhana yang patut kamu syukuri.

All themes and recommendations must also have English versions.

---

# 10. FUTURE SELF LETTER GENERATOR

## 10.1 Letter Objective

Generate a personal letter using the user's answers.

Indonesian title:

**Surat untuk Diriku di Masa Depan**

English title:

**A Letter to My Future Self**

## 10.2 Letter Structure

The generated letter should contain:

1. Opening: Addressing the future self.
2. Looking Back: Meaningful experiences.
3. Acknowledgment: Things the user has carried and learned.
4. Values: What the user wants to preserve.
5. Future Hopes: What they wish for.
6. Closing: A personal reminder.

## 10.3 Content Requirements

- Use actual user responses.
- Integrate free-text answers naturally.
- Incorporate relevant selected answers.
- Preserve the user's meaning.
- Use natural Indonesian or English according to the selected language.
- Avoid repetition.
- Avoid generic motivational clichés.
- Do not fabricate events or personal experiences.
- Do not force every answer into the letter.
- Handle blank answers gracefully.

## 10.4 Letter Preview and Unlock

1. Show the opening paragraphs of the user's own letter, fading out. The rest is not rendered yet.
2. "Lihat lengkap dan unduh" / "Read and download it all" opens the unlock step.
3. Required: email, phone number, Instagram confirmation, and consent to store the contact details.
4. Optional and unticked by default: consent to receive updates.
5. The follow button opens @relaxbaitullah in a new tab. Instagram does not let a website check a follow, so the user confirms it with a checkbox.
6. The letter opens only after the details have been saved to Google Sheets. If saving fails, keep the form filled in and show a retry message.
7. Send only name, email, phone number, language, and consent. Never send answers, themes, or letter text.

## 10.5 Letter Editing

Users must be able to:
- Read the generated letter.
- Edit all paragraphs.
- Add details.
- Delete sentences.
- Modify wording.
- Review the final version.

Automatically preserve edits during navigation.

The final edited version must be used for document export.

---

# 11. WORD DOCUMENT GENERATION

## 11.1 Primary Output

Format: `.docx`.

The project owner already has an approved Relax document template.

**Developer must use the supplied Relax template.**

Do not create an unrelated document design.

## 11.2 Document Implementation

Populate the existing template with the user's final edited letter.

Preserve:
- Relax logo.
- Approved typography.
- Brand colors.
- Document layout.
- Margins.
- Header/footer where included in the template.
- Paragraph formatting.

## 11.3 Output Requirements

The downloaded document must:
- Be editable.
- Open correctly in Microsoft Word.
- Be compatible with Google Docs.
- Contain the complete final letter.
- Preserve paragraph formatting.
- Use the selected language.
- Exclude quiz results and technical metadata unless explicitly included in the supplied template.

CTA:

Bahasa Indonesia: **Unduh Surat**

English: **Download Letter**

## 11.4 Technical Note

Use native DOCX generation or a reliable DOCX template-population method.

Do not simply rename a TXT or HTML file to `.docx`.

Test the actual downloaded file.

---

# 12. DIGITAL REFLECTION CARD

## 12.1 Objective

Provide users with a personalized visual output that they can save or share.

Two output types must be available.

## 12.2 Output A — Share Card

**Purpose:** Social sharing.

Content:
- One personalized reflection sentence.
- One relevant reflection theme.
- Tawakkul Edition design.
- Relax logo.
- Before the Journey logo.

The reflection sentence must be based on the user's actual answers and relevant theme.

Example:

"Aku sedang belajar menerima bahwa tidak semua hal harus kupahami hari ini."

The system may select from predefined reflection sentences mapped to the dominant theme.

Do not fabricate personal experiences.

Keep the design minimal and suitable for Instagram Story.

## 12.3 Output B — Personal Reflection Card

**Purpose:** Personal documentation.

Content:
- Reflection theme.
- Short personalized explanation.
- One practical action recommendation.
- Tawakkul Edition design.
- Relax branding.

Avoid overcrowding the layout.

## 12.4 Card Design

Users choose one of four designs for both cards. Each has one focal point and wide empty margins; the user's name appears on all of them.

| Design | Idea |
|---|---|
| Kaligrafi (default) | Ivory sheet on dark purple silk, one Arabic word per theme |
| Amplop | Envelope addressed to the user |
| Kertas | Ivory paper with a single gold star |
| Hening | Large type over a faint Relax calligraphy |

These are layout choices within Tawakkul Edition. They never affect the reflection result.

Arabic words in Kaligrafi:

| Theme | Word | Meaning |
|---|---|---|
| direction | وِجْهَة Wijhah | direction |
| resilience | بِدَايَة Bidayah | beginning |
| acceptance | رِضَا Ridha | acceptance, contentment |
| connection | صِلَة Shilah | bond |
| growth | هِمَّة Himmah | resolve, aspiration |
| spirituality | قُرْب Qurb | closeness |
| selfcare | رِفْق Rifq | gentleness |
| gratitude | شُكْر Syukur | gratitude |

Arabic campaign line: رسالة إلى نفسي في المستقبل. An Arabic speaker must check spelling and word choice before release.

## 12.5 Export Requirements

Format: PNG.

Target size:
1080 × 1920 px.

Aspect ratio:
9:16.

Requirements:
- High resolution.
- No pixelated text.
- No clipped elements.
- Correct typography.
- Correct visual proportions.
- Correct selected language.
- Correct logo placement.

CTA:

Bahasa Indonesia:
- Unduh Share Card.
- Unduh Personal Reflection Card.

English:
- Download Share Card.
- Download Personal Reflection Card.

---

# 13. CALENDAR REMINDER

Allow users to download a calendar reminder.

## Bahasa Indonesia

Title:
Baca Kembali Surat untuk Diriku

Description:
Luangkan waktu untuk membaca kembali surat yang pernah kamu tulis untuk dirimu sendiri.

## English

Title:
Revisit Your Letter to Yourself

Description:
Take a moment to read the letter you once wrote to your future self.

## Schedule

Date: 1 January 2028  
Time: 09.00 WIB  
Timezone: Asia/Jakarta.

## Technical Requirements

- Generate valid `.ics`.
- Use correct timezone handling.
- Support common calendar applications.
- Use the selected language.
- Provide download functionality.

CTA:
- Ingatkan Aku.
- Remind Me.

---

# 14. PRIVACY & DATA HANDLING

## 14.1 Core Principle

The reflection contains personal information.

Privacy must be treated as a core product requirement.

## 14.2 MVP Requirements

- No mandatory login.
- Email and phone number are required only to open the full letter, with explicit consent. They are stored in Google Sheets.
- Marketing consent is separate, optional, and unticked by default.
- Google Sheet access is limited to staff who need it.
- No unnecessary personal information collection.
- No server-side storage of reflection answers.
- No exposure of answers to other users.
- No personal answers in URLs.
- No free-text content in analytics.
- No sharing of personal responses without user action.

## 14.3 Local Storage

Use browser-based local persistence.

The user must be informed:
- Answers are saved locally.
- Reflection answers and letters are not sent to the server. Contact details are.
- Data may become unavailable if browser data is cleared.
- Data is not automatically synchronized across devices.
- Using another browser or device will not automatically restore the session.

## 14.4 Clear Data Function

Provide an option to clear saved reflection data.

Before deleting:
- Ask for confirmation.
- Explain that saved answers and generated content will be removed from the current browser.

## 14.5 Analytics

If analytics are implemented, only anonymous events may be tracked:

- Landing page viewed.
- Reflection started.
- Reflection completed.
- Letter unlocked.
- Letter downloaded.
- Share card downloaded.
- Personal card downloaded.

Do not track:
- Answer text.
- Reflection text.
- Generated letter content.
- Personal themes associated with identifiable users.

---

# 15. TECHNICAL REQUIREMENTS

## 15.1 Architecture

Recommended structure:

- Shared application components.
- Centralized localization.
- Structured question data.
- Structured answer IDs.
- Independent reflection engine.
- Local session persistence.
- DOCX generation module.
- PNG export module.
- ICS generation module.

One application should support both languages.

## 15.2 Responsive Implementation

Support:
- Mobile.
- Tablet.
- Desktop.

Use mobile-first development.

## 15.3 Browser Compatibility

Test:
- Google Chrome.
- Safari.
- Mobile Chrome.
- Mobile Safari.

## 15.4 Performance

- Optimize images.
- Load fonts efficiently.
- Minimize unnecessary libraries.
- Avoid unnecessary animation.
- Avoid layout shifts.
- Maintain responsive interactions.

## 15.5 Error Handling

Handle:
- Storage unavailable.
- Failed session recovery.
- Missing required answers.
- Failed DOCX generation.
- Failed PNG export.
- Failed ICS generation.
- Missing assets.
- Unsupported browser functionality.

All messages must follow the selected language.

---

# 16. ACCEPTANCE CRITERIA

## Language
- [ ] Bahasa Indonesia works.
- [ ] English works.
- [ ] All questions and options are available in both languages.
- [ ] Reflection results use selected language.
- [ ] Generated letters use selected language.
- [ ] Downloads use selected language.
- [ ] Language switching preserves responses.

## Reflection Journey
- [ ] Landing page works.
- [ ] Opening screen works.
- [ ] Four stages work.
- [ ] All 12 questions work.
- [ ] Navigation works.
- [ ] Progress indicator works.
- [ ] Answers persist across stages.

## Session Persistence
- [ ] Answers save automatically.
- [ ] Browser can restore unfinished session.
- [ ] Continue Reflection works.
- [ ] Start New Reflection works.
- [ ] Starting new session requires confirmation.
- [ ] Data remains until user deletes it or completes the reflection.
- [ ] Clear Data works.
- [ ] Storage limitations are communicated.

## Reflection Engine
- [ ] Answer IDs are mapped.
- [ ] Theme tags are defined.
- [ ] Scoring is deterministic.
- [ ] Dominant theme is selected.
- [ ] Secondary themes are selected.
- [ ] Action recommendation is relevant.
- [ ] Results are not presented as diagnoses.

## Letter
- [ ] Preview shows only the opening of the letter.
- [ ] Name is required and appears in the letter, cards, reminder, and screens.
- [ ] Unlock step validates every required field.
- [ ] Contact details arrive in Google Sheets, without answers or letter text.
- [ ] A failed save keeps the letter locked and offers a retry.
- [ ] Letter is generated.
- [ ] Actual responses are incorporated.
- [ ] Letter is coherent.
- [ ] Letter is editable.
- [ ] Edits persist.
- [ ] Relax template is implemented.
- [ ] DOCX download works.
- [ ] DOCX opens correctly.
- [ ] Both languages work.

## Digital Cards
- [ ] Share Card works.
- [ ] Personal Reflection Card works.
- [ ] Both cards use Tawakkul Edition. No edition picker is shown.
- [ ] Card content is personalized.
- [ ] Both languages work.
- [ ] PNG export works.
- [ ] Output is 1080 × 1920 px.
- [ ] No text clipping or pixelation.

## Calendar
- [ ] ICS file works.
- [ ] Date is correct.
- [ ] Time is correct.
- [ ] Language is correct.
- [ ] Calendar import is tested.

## Privacy
- [ ] No mandatory login.
- [ ] Contact details are collected only with consent.
- [ ] Answers remain local.
- [ ] No personal answers in analytics.
- [ ] Clear Data works.
- [ ] Privacy notice is displayed.

## Responsive
- [ ] Mobile tested.
- [ ] Tablet tested.
- [ ] Desktop tested.
- [ ] No broken navigation.
- [ ] No broken downloads.
- [ ] Fonts and assets load correctly.

---

# 17. DEVELOPMENT MILESTONES

## Phase 1 — Setup & Design Implementation
- Project setup.
- Design implementation.
- Asset integration.
- Responsive layout.
- Language architecture.

## Phase 2 — Reflection Journey
- Landing page.
- Opening screen.
- Four stages.
- 12 questions.
- Navigation.
- Progress indicator.
- Local session persistence.

## Phase 3 — Reflection Engine
- Answer mapping.
- Theme scoring.
- Dominant theme.
- Secondary themes.
- Action recommendation.
- Result screen.

## Phase 4 — Letter & Export
- Letter generation.
- Letter editor.
- Relax DOCX template integration.
- DOCX export.
- Card type selection.
- Share Card generation.
- Personal Reflection Card generation.
- PNG export.
- ICS generation.

## Phase 5 — QA & Deployment
- Bilingual testing.
- Responsive testing.
- Persistence testing.
- Download testing.
- Privacy testing.
- Bug fixing.
- Deployment.

Developer must provide a development timeline and identify dependencies before starting.

---

# 18. FINAL DELIVERABLES

Developer must provide:

1. Functional microsite.
2. Production deployment URL.
3. Complete source code.
4. Repository access.
5. Technical documentation.
6. Localization files.
7. Reflection engine documentation.
8. Session persistence documentation.
9. Privacy implementation documentation.
10. QA report.
11. DOCX export test.
12. PNG export test.
13. ICS export test.
14. Deployment and maintenance instructions.

---

# 19. PROJECT OWNER HANDOVER ASSETS

The project owner will provide:

| Asset | Purpose |
|---|---|
| Final UI Design, Tawakkul Edition | Main visual implementation reference |
| Existing Visual Assets | Logo, illustrations, folder, clips, postmark |
| Digital Card Design, Tawakkul Edition | Share Card and Personal Reflection Card |
| Relax DOCX Template | Official letter document layout |
| Approved Content and Copywriting | Approved source content |
| HTML Prototype | Functional flow reference |

Developer must review these materials before implementation.

If any asset is missing or unclear, request clarification rather than inventing a replacement.

---

# 20. CHANGE MANAGEMENT

Before development:
- Review all design files.
- Review the HTML prototype.
- Review the Relax DOCX template.
- Confirm the bilingual structure.
- Confirm local storage behavior.
- Confirm reflection engine architecture.
- Submit development timeline.

During development:
- Provide progress updates.
- Identify blockers early.
- Do not change approved copy.
- Do not redesign approved screens.
- Do not remove features without approval.
- Document technical deviations.

Any change affecting scope, functionality, user experience, or design must be approved by the project owner.

---

# 21. FINAL IMPLEMENTATION PRINCIPLE

The design direction, Indonesian copywriting, product concept, and user journey have already been established.

The developer's responsibility is to transform these approved materials into a reliable, functional, responsive, bilingual microsite.

Priorities:

1. Functional accuracy.
2. Design fidelity.
3. Reflection quality.
4. Bilingual consistency.
5. Session continuity.
6. Privacy.
7. Download reliability.
8. Maintainable code.

**The design is already done. The developer's job is implementation, functionality, responsiveness, and technical reliability, not redesign.**