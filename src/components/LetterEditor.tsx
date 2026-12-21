"use client";

import { useLayoutEffect, useRef } from "react";
import { EDITOR_PLACEHOLDER, REFLECTION_PROMPTS, type PromptId } from "@/lib/config";
import { BinderHoles, Button, Heading, Screen, Tape, TopBar } from "@/components/ui";

const MAX = 2000;

export default function LetterEditor({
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
    <Screen className="pb-0">
      <TopBar onBack={onBack} step={2} />
      <Heading className="mt-4 text-[38px] text-deep-purple">
        <span className="jr-ink inline-block">Dear Future Me,</span>
      </Heading>
      <p className="mt-2 text-[16px] leading-relaxed text-tinta/85">Tuliskan sesuatu yang ingin kamu ingat ketika membaca surat ini nanti.</p>
      <p className="mt-1 text-[14px] text-tinta/65">Tidak harus sempurna. Ambil waktumu.</p>

      <div className="jr-paper jr-page relative mt-6 pt-8 pr-5 pb-4 pl-12">
        <Tape className="-top-3 right-8 h-7 w-24 rotate-[-3deg]" />
        <BinderHoles />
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
          className="jr-ruled block w-full resize-none bg-transparent font-serif text-[19px] text-tinta placeholder:italic placeholder:text-tinta/55 focus:outline-none"
        />
        <p className="mt-2 text-right text-[13px] tabular-nums text-tinta/70">{count.toLocaleString("id-ID")} / 2.000</p>
      </div>
      <p className="mt-4 text-[13px] leading-relaxed text-tinta/75">Suratmu hanya ada di halaman ini dan tidak dikirim ke Relax. Memuat ulang atau menutup halaman akan menghapusnya.</p>

      <div className="sticky bottom-0 -mx-6 mt-auto bg-gradient-to-t from-ivory via-ivory to-transparent px-6 pt-8 pb-[max(env(safe-area-inset-bottom),14px)]">
        <Button onClick={onPreview} disabled={!letter.trim()}>
          Preview My Letter
        </Button>
      </div>
    </Screen>
  );
}
