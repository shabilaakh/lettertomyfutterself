"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { MAX_STORY, MAX_TITLE, RELAX_LINKS, type CategoryId } from "@/lib/journey/content";
import { charCount, splitSentences } from "@/lib/journey/sentences";
import { TEMPLATE_IDS, TEMPLATE_NAMES, type TemplateId } from "@/lib/journey/story/types";
import { Bar, Heading } from "./parts";

export type StoryImage = { blob: Blob; url: string };
export type StoryImages = Partial<Record<TemplateId, StoryImage>>;

/** Four designs of the same words. */
export function StoryPicker({
  images,
  failed,
  saved,
  text,
  selected,
  onSelect,
  onConfirm,
  onEdit,
  onAgain,
  onBack,
  onHistory,
}: {
  images: StoryImages;
  failed: boolean;
  saved: boolean;
  text: string;
  selected: TemplateId | null;
  onSelect: (t: TemplateId) => void;
  onConfirm: () => void;
  onEdit: () => void;
  onAgain: () => void;
  onBack: () => void;
  onHistory: () => void;
}) {
  const busy = !failed && TEMPLATE_IDS.some((t) => !images[t]);
  return (
    <section className="screen-enter mx-auto flex w-full max-w-[760px] flex-1 flex-col px-6">
      <Bar onBack={onBack} onHistory={onHistory} />
      <p role="status" className={`mt-3 text-[14px] ${saved ? "text-deep-purple" : "border border-deep-purple/40 bg-paper px-4 py-3 text-tinta"}`}>
        {saved
          ? "Tulisanmu sudah tersimpan di browser ini."
          : "Browser ini tidak mengizinkan penyimpanan, jadi tulisanmu akan hilang saat halaman ditutup. Kembali dan salin tulisanmu kalau ingin menyimpannya."}
      </p>
      <Heading className="mt-3 text-[36px] text-deep-purple">
        <span className="jr-ink inline-block">Your reflection, beautifully captured.</span>
      </Heading>
      <p className="mt-2 text-[16px] text-tinta/85">Choose a design that feels right to you.</p>

      <div className="mt-6 border-l-2 border-gold pl-4">
        <p className="font-serif text-[18px] leading-snug whitespace-pre-line italic text-tinta">{text}</p>
        <button type="button" onClick={onEdit} className="mt-1 min-h-11 text-[14px] font-semibold text-deep-purple underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-deep-purple">
          Edit Text
        </button>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4" aria-busy={busy}>
        {TEMPLATE_IDS.map((id) => {
          const image = images[id];
          const active = selected === id;
          return (
            <button key={id} type="button" aria-pressed={active} disabled={!image} onClick={() => onSelect(id)} className="group text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-deep-purple">
              <span className={`block aspect-[9/16] overflow-hidden rounded-[6px] bg-lavender-pita/50 transition-shadow ${active ? "shadow-[0_0_0_3px_#F6F2EE,0_0_0_6px_#4D3E75]" : "shadow-[0_16px_28px_-18px_rgba(52,34,94,0.8)]"}`}>
                {image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={image.url} alt={`Desain ${TEMPLATE_NAMES[id]}`} className="h-full w-full object-cover" />
                )}
              </span>
              <span className="mt-3 block text-[14px] text-tinta">
                {TEMPLATE_NAMES[id]}
                {active && <span className="font-semibold text-deep-purple"> · dipilih</span>}
              </span>
            </button>
          );
        })}
      </div>
      {failed && (
        <p role="alert" className="mt-5 text-[15px] text-tinta">
          Desainnya gagal dibuat. Cek koneksimu, lalu tekan Generate Again. Tulisanmu tetap ada.
        </p>
      )}

      <div className="sticky bottom-0 -mx-6 mt-auto flex flex-col gap-1 bg-gradient-to-t from-ivory via-ivory to-transparent px-6 pt-8 pb-[max(env(safe-area-inset-bottom),10px)]">
        <Button onClick={onConfirm} disabled={!selected || !images[selected]}>
          Choose This Design
        </Button>
        <Button variant="ghost" onClick={onAgain} disabled={busy}>
          {busy ? "Membuat desain…" : "Generate Again"}
        </Button>
      </div>
    </section>
  );
}

/** Pick sentences from the entry, or edit freely. The journal entry itself is not changed. */
export function StoryEditor({
  source,
  initialText,
  initialTitle,
  onApply,
  onBack,
}: {
  source: string;
  initialText: string;
  initialTitle: string;
  onApply: (text: string, title: string) => void;
  onBack: () => void;
}) {
  const [text, setText] = useState(initialText);
  const [title, setTitle] = useState(initialTitle);
  const sentences = splitSentences(source);
  const count = charCount(text.trim());
  const over = count - MAX_STORY;

  return (
    <section className="screen-enter mx-auto flex w-full max-w-[640px] flex-1 flex-col px-6">
      <Bar onBack={onBack} />
      <Heading className="mt-3 text-[34px] text-deep-purple">
        <span className="jr-ink inline-block">Edit your Story text</span>
      </Heading>
      <p className="mt-2 text-[15px] leading-relaxed text-tinta/85">Hanya teks di bawah ini yang tampil di Story. Jurnal aslimu tidak berubah.</p>

      <label htmlFor="story-text" className="mt-6 text-[14px] font-semibold text-tinta">
        Teks Story
      </label>
      <textarea
        id="story-text"
        rows={6}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-describedby="story-count"
        aria-invalid={over > 0}
        className="jr-page mt-2 w-full resize-y border border-deep-purple/30 px-4 py-3 font-serif text-[19px] leading-relaxed text-tinta focus:border-deep-purple focus:outline-none"
      />
      <p id="story-count" role="status" className={`mt-1.5 text-[13px] tabular-nums ${over > 0 ? "font-semibold text-deep-purple" : "text-tinta/75"}`}>
        {over > 0 ? `Terlalu panjang ${over} karakter untuk satu Story. Pendekkan, atau pilih satu kalimat.` : `${count} / ${MAX_STORY}`}
      </p>

      {sentences.length > 1 && (
        <fieldset className="mt-6">
          <legend className="text-[14px] font-semibold text-tinta">Atau pilih kalimat dari jurnalmu</legend>
          <ul className="mt-2 max-h-[300px] divide-y divide-deep-purple/15 overflow-y-auto border-y border-deep-purple/15">
            {sentences.map((s, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-pressed={text.trim() === s}
                  onClick={() => setText(s)}
                  className={`block min-h-11 w-full px-2 py-3 text-left font-serif text-[17px] leading-snug focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-deep-purple ${text.trim() === s ? "bg-deep-purple text-ivory" : "text-tinta hover:bg-paper"}`}
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        </fieldset>
      )}

      <label htmlFor="story-title" className="mt-6 text-[14px] font-semibold text-tinta">
        Judul pendek (opsional)
      </label>
      <input
        id="story-title"
        value={title}
        maxLength={MAX_TITLE}
        onChange={(e) => setTitle(e.target.value)}
        autoComplete="off"
        className="jr-page mt-2 min-h-12 w-full border border-deep-purple/30 px-4 font-serif text-[18px] text-tinta italic focus:border-deep-purple focus:outline-none"
      />

      <div className="sticky bottom-0 -mx-6 mt-auto bg-gradient-to-t from-ivory via-ivory to-transparent px-6 pt-8 pb-[max(env(safe-area-inset-bottom),14px)]">
        <Button onClick={() => onApply(text.trim(), title.trim())} disabled={!count || over > 0}>
          Use This Text
        </Button>
      </div>
    </section>
  );
}

export function StoryFinal({
  image,
  template,
  category,
  status,
  onEdit,
  onOther,
  onDownload,
  onShare,
  onRelax,
  onBack,
  onHistory,
}: {
  image: StoryImage | undefined;
  template: TemplateId;
  category: CategoryId;
  status: string;
  onEdit: () => void;
  onOther: () => void;
  onDownload: () => void;
  onShare: () => void;
  onRelax: () => void;
  onBack: () => void;
  onHistory: () => void;
}) {
  const relax = RELAX_LINKS[category];
  const small = "inline-flex min-h-12 items-center justify-center rounded-full border border-ivory/45 px-3 text-[15px] font-semibold text-ivory hover:border-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory";
  return (
    <section className="jr-leather flex flex-1 flex-col bg-tinta text-ivory">
      <div className="screen-enter mx-auto flex w-full max-w-[560px] flex-1 flex-col px-6 pb-10">
        <Bar onBack={onBack} onHistory={onHistory} onDark />
        <Heading className="sr-only">Pratinjau Story</Heading>
        <div className="mx-auto mt-2 aspect-[9/16] w-[min(100%,calc((100dvh-150px)*0.5625))] min-w-[240px] overflow-hidden rounded-[8px] bg-royal-purple shadow-[0_30px_60px_-24px_rgba(0,0,0,0.8)]">
          {image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image.url} alt={`Story dengan desain ${TEMPLATE_NAMES[template]}`} className="h-full w-full" />
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <Button variant="light" onClick={onShare} disabled={!image}>
            Share to Instagram
          </Button>
          <button type="button" onClick={onDownload} disabled={!image} className={small}>
            Download Story
          </button>
          <div className="grid grid-cols-[2fr_3fr] gap-3">
            <button type="button" onClick={onEdit} className={small}>
              Edit Text
            </button>
            <button type="button" onClick={onOther} className={small}>
              Choose Another Design
            </button>
          </div>
          <p role="status" className="min-h-5 text-center text-[14px] leading-relaxed text-ivory/85">
            {status || "Di menu bagikan, pilih Instagram lalu Story. Kalau tombolnya tidak jalan, tekan lama gambar untuk menyimpannya."}
          </p>
        </div>

        <aside className="mt-8 border-t border-gold/40 pt-6">
          <p className="max-w-[44ch] text-[15px] leading-relaxed text-ivory/90">{relax.text}</p>
          <a href={relax.href} target="_blank" rel="noopener noreferrer" onClick={onRelax} className="mt-1 inline-flex min-h-11 items-center text-[15px] font-semibold text-champagne underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-champagne">
            {relax.cta}
          </a>
        </aside>
      </div>
    </section>
  );
}
