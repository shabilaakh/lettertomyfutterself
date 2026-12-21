"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import Mark from "@/components/Mark";
import CalendarHelp from "@/components/CalendarHelp";
import { DESCRIPTOR, EDITOR_PLACEHOLDER, INSTAGRAM_HANDLE, INSTAGRAM_URL, REFLECTION_PROMPTS, SHOW_TAGLINE, TAGLINE, type PromptId } from "@/lib/config";
import { COPY } from "@/lib/copy";
import { copyLetter, downloadLetter } from "@/lib/download-letter";
import { track } from "@/lib/analytics";
import { ABar, AButton, AHeading, AScreen, ArchiveGround, Folder, Glass, GoldArrow, InkPostmark, MetaRow } from "./parts";

const MAX = 2000;

export function ArchiveWelcome({ onStart, onSwitch }: { onStart: () => void; onSwitch: () => void }) {
  const c = COPY.welcome;
  return (
    <ArchiveGround>
      <AScreen className="pb-8">
        <MetaRow folio="01" />
        <AHeading stack lead={c.title[0]} rest={c.title[1]} className="mt-14 text-[clamp(46px,14vw,80px)]" />
        <p className="mt-5 font-serif text-[22px] italic text-light-champagne">{c.sub}</p>

        <Folder className="mt-9" label="[ 01 ]" meta="Personal file">
          <div className="mt-5 space-y-2 text-[15px] leading-relaxed text-tinta/85">
            {c.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div aria-hidden className="h-20" />
          <InkPostmark className="right-4 bottom-1 rotate-[-12deg] opacity-90" />
        </Folder>

        <div className="mt-auto pt-10">
          <GoldArrow label={c.cta} onClick={onStart} />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 text-[13px] text-ivory/80">
            <Link href="/privasi" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory">
              {c.privacy}
            </Link>
            <button type="button" onClick={onSwitch} className="min-h-11 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory">
              {c.switchLook}
            </button>
          </div>
        </div>
      </AScreen>
    </ArchiveGround>
  );
}

export function ArchiveReflection({
  selected,
  onSelect,
  onBack,
  onContinue,
}: {
  selected: PromptId | null;
  onSelect: (id: PromptId | null) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const c = COPY.reflection;
  return (
    <ArchiveGround>
      <AScreen className="pb-8">
        <ABar onBack={onBack} step={1} />
        <AHeading lead="Take" rest="a moment." className="mt-8 text-[44px]" />
        <p className="mt-3 text-[16px] leading-relaxed text-ivory/85">{c.body}</p>
        <p className="mt-1 text-[14px] text-ivory/65">{c.hint}</p>

        <ul className="mt-7 flex flex-col gap-3" role="radiogroup" aria-label="Pertanyaan refleksi">
          {REFLECTION_PROMPTS.map((p, i) => {
            const active = selected === p.id;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelect(active ? null : p.id)}
                  className={`flex min-h-16 w-full items-center gap-4 rounded-[22px] px-5 py-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory ${
                    active ? "border border-gold/70 bg-[#120A26] text-ivory shadow-[0_18px_30px_-18px_rgba(0,0,0,0.95)]" : "ar-glass text-ivory/90 hover:bg-white/10"
                  }`}
                >
                  <span className={`text-[13px] font-semibold tabular-nums ${active ? "text-gold" : "text-ivory/55"}`}>0{i + 1}</span>
                  <span className="flex-1 text-[16px] leading-snug">{p.text}</span>
                  {active && (
                    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden className="text-gold">
                      <path d="m3.5 9.5 3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-auto pt-8">
          <AButton onClick={onContinue}>{c.cta}</AButton>
        </div>
      </AScreen>
    </ArchiveGround>
  );
}

export function ArchiveEditor({
  prompt,
  letter,
  setLetter,
  onBack,
  onPreview,
}: {
  prompt: PromptId | null;
  letter: string;
  setLetter: (v: string) => void;
  onBack: () => void;
  onPreview: () => void;
}) {
  const c = COPY.editor;
  const ref = useRef<HTMLTextAreaElement>(null);
  const promptText = REFLECTION_PROMPTS.find((p) => p.id === prompt)?.text;
  const count = [...letter].length;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 306)}px`;
  }, [letter]);

  return (
    <ArchiveGround>
      <AScreen className="pb-0">
        <ABar onBack={onBack} step={2} />
        <AHeading lead="Dear" rest="Future Me," className="mt-6 text-[42px]" />
        <p className="mt-3 text-[16px] leading-relaxed text-ivory/85">{c.body}</p>
        <p className="mt-1 text-[14px] text-ivory/65">{c.hint}</p>

        <Folder className="mt-7" label="[ 02 ]" meta="Draft · 2026" clip={false}>
          <div className="ar-sheet relative mt-4 rounded-[6px] px-4 pt-4 pb-3">
            {promptText && <p className="mb-2 font-serif text-[16px] leading-snug italic text-royal-purple">{promptText}</p>}
            <label htmlFor="letter" className="sr-only">
              Isi surat
            </label>
            <textarea
              id="letter"
              ref={ref}
              value={letter}
              onChange={(e) => setLetter([...e.target.value].slice(0, MAX).join(""))}
              maxLength={MAX}
              placeholder={EDITOR_PLACEHOLDER}
              autoComplete="off"
              spellCheck
              className="ar-ruled block w-full resize-none bg-transparent text-[17px] text-tinta placeholder:text-tinta/55 focus:outline-none"
            />
            <p className="mt-2 text-right text-[12px] font-semibold tracking-[0.1em] text-tinta/70 tabular-nums">{count.toLocaleString("id-ID")} / 2.000</p>
          </div>
        </Folder>
        <p className="mt-4 text-[13px] leading-relaxed text-ivory/75">{c.note}</p>

        <div className="sticky bottom-0 -mx-6 mt-auto bg-gradient-to-t from-[#1B0F36] via-[#1B0F36] to-transparent px-6 pt-8 pb-[max(env(safe-area-inset-bottom),14px)]">
          <AButton onClick={onPreview} disabled={!letter.trim()}>
            {c.cta}
          </AButton>
        </div>
      </AScreen>
    </ArchiveGround>
  );
}

export function ArchivePreview({ letter, onEdit, onBack, onGenerate }: { letter: string; onEdit: () => void; onBack: () => void; onGenerate: () => void }) {
  const c = COPY.preview;
  const [status, setStatus] = useState("");
  return (
    <ArchiveGround>
      <AScreen className="pb-8">
        <ABar onBack={onBack} step={3} />
        <AHeading lead="A little note" rest="to your future self." className="mt-6 text-[36px]" />

        <Folder className="mt-7" label="[ 03 ]" meta="Sealed letter">
          <article className="ar-sheet relative mt-4 rounded-[6px] px-5 pt-5 pb-6">
            <p className="font-serif text-[22px] italic text-deep-purple">{c.salutation}</p>
            <div className="ar-ruled mt-2 text-[16.5px] break-words whitespace-pre-wrap text-tinta">{letter.trim()}</div>
            <p className="mt-5 text-right text-[11px] font-semibold tracking-[0.18em] text-tinta/75 uppercase">Open on · {c.date}</p>
          </article>
        </Folder>

        <p className="mt-5 text-[13.5px] leading-relaxed text-ivory/80">{c.notice}</p>

        <div className="mt-6 flex flex-col gap-3">
          <GoldArrow label={c.generate} onClick={onGenerate} />
          <div className="grid grid-cols-3 gap-2">
            <AButton variant="glass" className="px-1 text-[14px]" onClick={onEdit}>
              {c.edit}
            </AButton>
            <AButton
              variant="glass"
              className="px-1 text-[14px]"
              onClick={async () => {
                const ok = await copyLetter(letter);
                if (ok) track("letter_copied");
                setStatus(ok ? c.copied : c.copyFailed);
              }}
            >
              {c.copy}
            </AButton>
            <AButton
              variant="glass"
              className="px-1 text-[13.5px] whitespace-nowrap"
              onClick={() => {
                downloadLetter(letter);
                track("letter_downloaded");
                setStatus(c.downloaded);
              }}
            >
              {c.txt}
            </AButton>
          </div>
          <p className="min-h-5 text-center text-[13px] text-ivory/80" role="status">
            {status}
          </p>
        </div>
      </AScreen>
    </ArchiveGround>
  );
}

export function ArchiveCard({
  cardUrl,
  error,
  status,
  onDownload,
  onShare,
  onBack,
  onContinue,
}: {
  cardUrl: string | null;
  error: boolean;
  status: string;
  onDownload: () => void;
  onShare: () => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const c = COPY.card;
  return (
    <ArchiveGround>
      <AScreen className="pb-8">
        <ABar onBack={onBack} step={4} />
        <AHeading lead="Your" rest="keepsake card." className="mt-4 text-center text-[34px]" />
        <p className="mx-auto mt-2 max-w-[34ch] text-center text-[14px] text-ivory/80">{c.sub}</p>

        <Glass className="mx-auto mt-6 w-[min(76vw,316px)] p-2">
          <div className="relative aspect-[9/16] overflow-hidden rounded-[20px] bg-[#120A26]">
            {cardUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cardUrl} alt={c.alt} className="h-full w-full" />
            ) : (
              <div className="flex h-full items-center justify-center px-6 text-center text-[13px] text-ivory/75">{error ? c.failed : c.loading}</div>
            )}
          </div>
        </Glass>

        <div className="mt-7 flex flex-col gap-3">
          <AButton onClick={onShare} disabled={!cardUrl}>
            {c.share}
          </AButton>
          <AButton variant="glass" onClick={onDownload} disabled={!cardUrl}>
            {c.download}
          </AButton>
          <p className="min-h-5 text-center text-[13px] leading-relaxed text-ivory/80" role="status">
            {status || c.hint}
          </p>
          <button type="button" onClick={onContinue} className="min-h-11 text-[15px] font-semibold text-ivory underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory">
            {c.next}
          </button>
        </div>
      </AScreen>
    </ArchiveGround>
  );
}

export function ArchiveReminder({ onAddCalendar, onBack, onDone }: { onAddCalendar: () => boolean; onBack: () => void; onDone: () => void }) {
  const c = COPY.reminder;
  const [downloaded, setDownloaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <ArchiveGround>
      <AScreen className="pb-8">
        <ABar onBack={onBack} step={5} />
        <AHeading lead="A little reminder" rest="for your future self." className="mt-6 text-[36px]" />
        <div className="mt-3 space-y-2 text-[16px] leading-relaxed text-ivory/85">
          {c.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        {/* Date card: glass frame, ivory index card inside */}
        <Glass className="mx-auto mt-8 w-[236px] p-3">
          <div className="ar-folder relative rounded-[18px] px-4 pt-3 pb-5 text-center text-tinta">
            <div className="flex justify-between text-[10px] font-semibold tracking-[0.2em] text-tinta/70">
              <span>[ 05 ]</span>
              <span>{c.month}</span>
            </div>
            <p className="mt-1 text-[96px] leading-none font-semibold tracking-[-0.04em] text-tinta">{c.day}</p>
            <p className="mt-1 text-[13px] font-semibold tracking-[0.16em] text-tinta/75">{c.yearTime}</p>
          </div>
        </Glass>
        <p className="mt-4 text-center text-[12px] text-ivory/65">{c.timeNote}</p>

        <div className="mt-7 flex flex-col gap-3">
          <GoldArrow
            label={c.add}
            onClick={() => {
              const ok = onAddCalendar();
              setDownloaded(ok);
              setFailed(!ok);
            }}
          />
          {downloaded && (
            <p className="text-center text-[13.5px] text-ivory/80" role="status">
              {c.done}
            </p>
          )}
          {failed && (
            <p className="text-center text-[13.5px] text-ivory/80" role="status">
              {c.failed}
            </p>
          )}
          <AButton variant={downloaded ? "glass" : "ghost"} onClick={onDone}>
            {downloaded ? c.next : c.later}
          </AButton>
        </div>
        <CalendarHelp open={failed} dark />
      </AScreen>
    </ArchiveGround>
  );
}

export function ArchiveCompletion({
  status,
  onDownloadLetter,
  onDownloadCard,
  onAddCalendar,
  onShare,
  onRestart,
}: {
  status: string;
  onDownloadLetter: () => void;
  onDownloadCard: () => void;
  onAddCalendar: () => void;
  onShare: () => void;
  onRestart: () => void;
}) {
  const c = COPY.completion;
  return (
    <ArchiveGround>
      <AScreen className="pb-8">
        <MetaRow folio="06" />
        <AHeading lead="Some words are" rest="worth keeping." className="mt-12 text-[clamp(42px,12.5vw,70px)]" />
        <p className="mt-4 text-[16px] leading-relaxed text-ivory/90">{c.body}</p>

        <Glass className="mt-8 p-5">
          <p className="text-center font-serif text-[20px] leading-snug italic text-light-champagne">{c.prayer}</p>
          <div className="mt-5 grid grid-cols-1 gap-2.5">
            <AButton onClick={onDownloadLetter}>{c.letter}</AButton>
            <AButton variant="glass" onClick={onDownloadCard}>
              {c.card}
            </AButton>
            <AButton variant="glass" onClick={onAddCalendar}>
              {c.calendar}
            </AButton>
            <AButton variant="glass" onClick={onShare}>
              {c.share}
            </AButton>
          </div>
          <p className="mt-3 min-h-5 text-center text-[13px] text-ivory/80" role="status">
            {status}
          </p>
        </Glass>

        <div className="mt-auto flex items-end justify-between gap-4 pt-10">
          <div>
            <div className="flex items-center gap-2.5">
              <Mark className="h-8 bg-ivory" />
              <span className="text-[13px] tracking-[0.16em] text-ivory" style={{ fontFamily: "var(--font-marcellus), Georgia, serif" }}>
                RELAX BAITULLAH
              </span>
            </div>
            <p className="mt-2 font-serif text-[16px] italic text-ivory/85">{DESCRIPTOR}</p>
            {SHOW_TAGLINE && <p className="mt-1 text-[13px] text-ivory/75">{TAGLINE}</p>}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-6 text-[13px] text-ivory/85">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory">
            {INSTAGRAM_HANDLE}
          </a>
          <button type="button" onClick={onRestart} className="min-h-11 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory">
            {c.restart}
          </button>
        </div>
      </AScreen>
    </ArchiveGround>
  );
}
