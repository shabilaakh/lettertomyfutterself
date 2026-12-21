"use client";

import { useLayoutEffect, useRef } from "react";
import { Button } from "@/components/ui";
import { categoryById, MAX_ENTRY, type CategoryId } from "@/lib/journey/content";
import { charCount } from "@/lib/journey/sentences";
import { Bar, Heading, StorageNote, Tape } from "./parts";

export default function Writer({
  category,
  prompt,
  text,
  editing,
  restored,
  onPrompt,
  onText,
  onSave,
  onBack,
  onHistory,
}: {
  category: CategoryId;
  prompt: string;
  text: string;
  editing: boolean;
  restored: boolean;
  onPrompt: (p: string) => void;
  onText: (t: string) => void;
  onSave: () => void;
  onBack: () => void;
  onHistory: () => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const { name, prompts } = categoryById(category);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 306)}px`;
  }, [text]);

  const nextPrompt = () => onPrompt(prompts[(prompts.indexOf(prompt) + 1) % prompts.length]);

  return (
    <section className="screen-enter mx-auto flex w-full max-w-[640px] flex-1 flex-col px-6">
      <Bar onBack={onBack} onHistory={onHistory} />
      <p className="mt-4 text-[15px] font-semibold text-deep-purple">{name}</p>
      <Heading className="mt-1 text-[32px] text-deep-purple">
        <span className="jr-ink inline-block">{prompt}</span>
      </Heading>
      <button type="button" onClick={nextPrompt} className="mt-1 min-h-11 self-start text-[14px] text-deep-purple underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-deep-purple">
        Ganti pertanyaan
      </button>

      <div className="jr-paper jr-page relative mt-5 pt-8 pr-5 pb-4 pl-12">
        <Tape className="-top-3 right-8 h-7 w-24 rotate-[-3deg]" />
        <span aria-hidden className="absolute inset-y-6 left-3.5 flex flex-col justify-between">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="block h-3.5 w-3.5 rounded-full bg-[#DDD3DF] shadow-[inset_0_2px_3px_rgba(52,34,94,0.45)]" />
          ))}
        </span>
        <label htmlFor="journal" className="sr-only">
          Tulisanmu
        </label>
        <textarea
          id="journal"
          ref={ref}
          value={text}
          onChange={(e) => onText([...e.target.value].slice(0, MAX_ENTRY).join(""))}
          placeholder="Tulis apa pun yang ingin kamu ingat. Pertanyaan di atas hanya panduan."
          autoComplete="off"
          spellCheck={false}
          className="jr-ruled block w-full resize-none bg-transparent font-serif text-[19px] text-tinta placeholder:italic placeholder:text-tinta/60 focus:outline-none"
        />
        <p className="mt-2 text-right text-[13px] tabular-nums text-tinta/75">
          {charCount(text).toLocaleString("id-ID")} / {MAX_ENTRY.toLocaleString("id-ID")}
        </p>
      </div>
      {restored && <p className="mt-4 text-[14px] text-deep-purple">Tulisanmu yang belum disimpan dibuka lagi di sini.</p>}
      <StorageNote className="mt-4" />

      <div className="sticky bottom-0 -mx-6 mt-auto bg-gradient-to-t from-ivory via-ivory to-transparent px-6 pt-8 pb-[max(env(safe-area-inset-bottom),14px)]">
        <Button onClick={onSave} disabled={!text.trim()}>
          {editing ? "Save Changes" : "Save My Reflection"}
        </Button>
      </div>
    </section>
  );
}
