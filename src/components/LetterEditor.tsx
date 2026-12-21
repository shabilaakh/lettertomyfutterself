"use client";

import { useLayoutEffect, useRef } from "react";
import { EDITOR_PLACEHOLDER, REFLECTION_PROMPTS, type PromptId } from "@/lib/config";
import { Button, MiniStamp, Screen, TopBar } from "@/components/ui";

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
    el.style.height = `${Math.max(el.scrollHeight, 288)}px`;
  }, [letter]);

  return (
    <Screen className="pb-6">
      <TopBar onBack={onBack} step={2} />
      <div className="mt-4">
        <h2 className="font-serif text-[36px] leading-tight italic text-deep-purple sm:text-[40px]">Dear Future Me,</h2>
        <p className="mt-3 text-[16px] leading-relaxed text-tinta/85">Tuliskan sesuatu yang ingin kamu ingat ketika membaca surat ini nanti.</p>
        <p className="mt-1 text-[14px] text-tinta/60">Tidak harus sempurna. Ambil waktumu.</p>
      </div>

      <div className="airmail relative mt-6 rounded-[3px] shadow-[0_18px_40px_-26px_rgba(52,34,94,0.7)]">
        <MiniStamp className="absolute -top-4 right-4 h-[62px] w-[50px] rotate-[4deg]" />
        <div className="px-5 pt-6 pb-3">
          {promptText ? (
            <p className="mb-3 max-w-[85%] font-serif text-[16px] leading-snug italic text-royal-purple">{promptText}</p>
          ) : (
            <p className="mb-3 font-serif text-[16px] italic text-royal-purple">Untukku, 1 Januari 2028</p>
          )}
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
            className="ruled block w-full resize-none bg-transparent font-serif text-[18px] text-tinta placeholder:italic placeholder:text-deep-purple/35 focus:outline-none"
          />
          <div className="mt-1 flex items-center justify-between gap-3 border-t border-deep-purple/10 pt-2 text-[12px] text-tinta/55">
            <span>Hanya ada di perangkatmu. Memuat ulang halaman akan menghapusnya.</span>
            <span className="shrink-0 tabular-nums">{count.toLocaleString("id-ID")} / 2.000</span>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 -mx-6 mt-auto bg-gradient-to-t from-ivory via-ivory to-transparent px-6 pt-8 pb-[max(env(safe-area-inset-bottom),12px)]">
        <Button onClick={onPreview} disabled={!letter.trim()}>
          Preview My Letter
        </Button>
      </div>
    </Screen>
  );
}
