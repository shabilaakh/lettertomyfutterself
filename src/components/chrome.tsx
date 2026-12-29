"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { IS_DRAFT } from "@/lib/config";
import { DICTS, type Dict, type Lang } from "@/lib/i18n";
import { AButton } from "./archive/parts";

const link = "inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory";

export function DraftStrip({ t }: { t: Dict }) {
  if (!IS_DRAFT) return null;
  return <div className="bg-tinta py-1 text-center text-[10px] font-bold tracking-[0.16em] text-ivory uppercase">{t.common.draft}</div>;
}

export function LanguageToggle({ lang, onLang, t }: { lang: Lang; onLang: (l: Lang) => void; t: Dict }) {
  return (
    <div role="group" aria-label={t.common.language} className="-ml-3 flex items-center">
      {(["id", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          aria-label={DICTS[l].meta.name}
          onClick={() => onLang(l)}
          className={`min-h-11 min-w-11 rounded-full text-[13px] font-semibold focus-visible:outline-2 focus-visible:outline-ivory ${lang === l ? "text-gold" : "text-ivory/65 hover:text-ivory"}`}
        >
          {DICTS[l].meta.short}
        </button>
      ))}
    </div>
  );
}

/** Quiet utility row at the end of every screen. */
export function Utility({ lang, onLang, onClear, t }: { lang: Lang; onLang: (l: Lang) => void; onClear?: () => void; t: Dict }) {
  return (
    <div className="relative mx-auto flex w-full max-w-[544px] flex-wrap items-center justify-between gap-x-4 px-8 pb-[max(env(safe-area-inset-bottom),24px)] text-[12.5px] text-ivory/80">
      <LanguageToggle lang={lang} onLang={onLang} t={t} />
      <div className="flex gap-x-5">
        {onClear && (
          <button type="button" onClick={onClear} className={link}>
            {t.common.clear}
          </button>
        )}
        {/* New tab, so an unfinished session is never left behind. */}
        <Link href={`/privasi#${lang}`} target="_blank" className={link}>
          {t.common.privacy}
        </Link>
      </div>
    </div>
  );
}

export function Confirm({ title, body, ok, cancel, warn, onOk, onCancel }: { title: string; body: string; ok: string; cancel: string; warn?: string; onOk: () => void; onCancel: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}t`}
      aria-describedby={`${id}b`}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="ar-dialog ar-folder m-auto w-[min(calc(100vw-40px),420px)] rounded-[22px] p-6 text-tinta"
    >
      <h2 id={`${id}t`} className="text-[24px] leading-tight font-semibold tracking-[-0.02em]">
        {title}
      </h2>
      <p id={`${id}b`} className="mt-3 text-[15px] leading-relaxed text-tinta/85">
        {warn && <strong>{warn} </strong>}
        {body}
      </p>
      <div className="mt-6 flex flex-col gap-2.5">
        <AButton variant="dark" onClick={onOk}>
          {ok}
        </AButton>
        <button type="button" autoFocus onClick={onCancel} className="min-h-12 rounded-2xl border border-tinta/30 text-[15px] font-semibold hover:bg-white/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta">
          {cancel}
        </button>
      </div>
    </dialog>
  );
}
