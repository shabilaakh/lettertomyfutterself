import { REFLECTION_PROMPTS, type PromptId } from "@/lib/config";
import { Button, Heading, PaperGround, Screen, TopBar } from "@/components/ui";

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
    <PaperGround>
      <Screen className="pb-8">
        <TopBar onBack={onBack} step={1} />
        <Heading className="mt-5 text-[40px] text-deep-purple">
          <span className="jr-ink inline-block">Take a moment.</span>
        </Heading>
        <p className="mt-2 text-[16px] leading-relaxed text-tinta/85">Apa yang ingin kamu ingat ketika membaca surat ini nanti?</p>
        <p className="mt-1 text-[14px] text-tinta/65">Pilih satu kalau membantu, atau langsung lanjut menulis.</p>

        <ul className="mt-7 flex flex-col gap-4" role="radiogroup" aria-label="Pertanyaan refleksi">
          {REFLECTION_PROMPTS.map((p, i) => {
            const active = selected === p.id;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelect(active ? null : p.id)}
                  className={`perforated flex min-h-16 w-full items-center gap-4 px-5 py-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-deep-purple ${
                    active ? "jr-leather bg-deep-purple text-ivory shadow-[0_14px_26px_-16px_rgba(52,34,94,0.95)]" : "jr-paper bg-paper text-tinta shadow-[0_12px_24px_-20px_rgba(52,34,94,0.7)]"
                  }`}
                  style={{ ["--hole" as string]: "#F6F2EE", ["--r" as string]: "3.5px", ["--g" as string]: "11px" }}
                >
                  <span className={`font-serif text-[24px] italic ${active ? "text-gold" : "text-muted-lavender"}`}>0{i + 1}</span>
                  <span className="font-serif text-[18px] leading-snug italic">{p.text}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-auto pt-8">
          <Button onClick={onContinue}>Continue Writing</Button>
        </div>
      </Screen>
    </PaperGround>
  );
}
