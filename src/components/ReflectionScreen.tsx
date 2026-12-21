import { REFLECTION_PROMPTS, type PromptId } from "@/lib/config";
import { Button, Screen, TopBar } from "@/components/ui";

export default function ReflectionScreen({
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
  return (
    <Screen className="pb-8">
      <TopBar onBack={onBack} step={1} />
      <div className="mt-6">
        <h2 className="font-serif text-[36px] leading-tight italic text-deep-purple sm:text-[40px]">Take a moment.</h2>
        <p className="mt-3 text-[16px] leading-relaxed text-tinta/85">Apa yang ingin kamu ingat ketika membaca surat ini nanti?</p>
        <p className="mt-1 text-[14px] text-tinta/60">Pilih satu kalau membantu, atau langsung lanjut menulis.</p>
      </div>
      <ul className="mt-7 flex flex-col gap-3.5" role="radiogroup" aria-label="Pertanyaan refleksi">
        {REFLECTION_PROMPTS.map((p, i) => {
          const active = selected === p.id;
          return (
            <li key={p.id}>
              <button
                role="radio"
                aria-checked={active}
                onClick={() => onSelect(active ? null : p.id)}
                className={`perforated flex min-h-16 w-full items-center gap-4 px-5 py-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-deep-purple ${
                  active ? "paper-grain-light bg-deep-purple text-ivory shadow-[0_12px_24px_-16px_rgba(52,34,94,0.9)]" : "bg-paper text-tinta hover:bg-white"
                }`}
                style={{ ["--hole" as string]: "#F6F2EE", ["--r" as string]: "3.5px", ["--g" as string]: "11px" }}
              >
                <span className={`font-serif text-[22px] italic ${active ? "text-gold" : "text-muted-lavender"}`}>0{i + 1}</span>
                <span className={`h-8 w-px ${active ? "bg-ivory/30" : "bg-deep-purple/15"}`} aria-hidden />
                <span className="text-[15.5px] leading-snug">{p.text}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto pt-8">
        <Button onClick={onContinue}>Continue Writing</Button>
      </div>
    </Screen>
  );
}
