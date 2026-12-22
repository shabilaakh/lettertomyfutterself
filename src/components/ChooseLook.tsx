import { COPY } from "@/lib/copy";
import { BrandName, Heading, PaperGround, Rings, Screen } from "@/components/ui";
import { BinderClip, PaperClip } from "@/components/archive/parts";

export type Look = "female" | "male";

/** First screen: pick the look. Only the visuals change; the choice is not stored or tracked. */
export default function ChooseLook({ onChoose }: { onChoose: (look: Look) => void }) {
  const c = COPY.choose;
  return (
    <PaperGround>
      <Screen className="pt-8 pb-8">
        <BrandName />
        <Heading className="mt-12 text-[44px] text-deep-purple">
          <span className="jr-ink inline-block">{c.title}</span>
        </Heading>
        <p className="mt-2 text-[16px] leading-relaxed text-tinta/85">{c.body}</p>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onChoose("female")}
            aria-label={`${c.female}, ${c.femaleSub}`}
            className="group flex flex-col items-stretch gap-3 rounded-[18px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-deep-purple"
          >
            <span aria-hidden className="jr-leather relative block aspect-[3/4] overflow-hidden rounded-[10px] bg-[linear-gradient(135deg,#5B4C84,#4D3E75_45%,#34225E)] shadow-[0_22px_34px_-20px_rgba(52,34,94,0.95)] transition group-hover:-translate-y-1">
              <span aria-hidden className="absolute inset-y-0 left-0 w-4 bg-[linear-gradient(90deg,#22143F,#4D3E75_55%,#22143F)]" />
              <Rings count={3} className="top-[10%] left-0 h-[34%] origin-top-left scale-[0.6]" />
              <Rings count={3} className="bottom-[10%] left-0 h-[34%] origin-bottom-left scale-[0.6]" />
              <span className="absolute inset-x-0 top-[24%] pr-3 pl-9 font-serif text-[22px] leading-[1.05] italic">
                <span className="jr-foil inline-block">
                  A Letter to
                  <br />
                  My Future Self
                </span>
              </span>
              <span aria-hidden className="jr-tape absolute right-4 bottom-[16%] h-5 w-14 rotate-[-6deg]" />
              <span aria-hidden className="jr-page absolute right-3 bottom-[8%] h-[22%] w-[58%] rotate-[-3deg]" />
            </span>
            <span className="flex min-h-14 flex-col items-center justify-center rounded-2xl bg-deep-purple px-3 py-2 text-center text-ivory group-hover:bg-royal-purple">
              <span className="text-[15px] font-semibold">{c.female}</span>
              <small className="text-[12.5px] text-ivory/80">{c.femaleSub}</small>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChoose("male")}
            aria-label={`${c.male}, ${c.maleSub}`}
            className="group flex flex-col items-stretch gap-3 rounded-[18px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-deep-purple"
          >
            <span aria-hidden className="ar-ground relative block aspect-[3/4] overflow-hidden rounded-[10px] bg-[#1B0F36] shadow-[0_22px_34px_-20px_rgba(27,15,54,0.95)] transition group-hover:-translate-y-1">
              <span aria-hidden className="absolute -top-10 -left-10 h-32 w-32 rounded-full bg-[#5B4C84] opacity-40 blur-[40px]" />
              <span className="absolute top-[12%] left-4 font-sans text-[21px] leading-[1.02] font-semibold tracking-[-0.02em]">
                <span className="ar-fade">A Letter to</span>
                <br />
                <span className="text-ivory">My Future Self</span>
              </span>
              <span aria-hidden className="absolute right-[12%] bottom-[9%] left-[12%] h-[44%]">
                <span className="ar-folder absolute top-0 left-0 h-4 w-[44%] rounded-t-[6px]" />
                <span className="ar-folder absolute inset-x-0 top-3 bottom-0 rounded-[8px] rounded-tl-none" />
              </span>
              <span className="absolute right-[18%] bottom-[38%] block origin-top scale-[0.5]">
                <PaperClip className="top-0 right-0" />
              </span>
              <span className="absolute right-[10%] bottom-[22%] block origin-right scale-[0.55]">
                <BinderClip className="top-0 right-0" />
              </span>
            </span>
            <span className="flex min-h-14 flex-col items-center justify-center rounded-2xl bg-[#1B0F36] px-3 py-2 text-center text-ivory group-hover:bg-tinta">
              <span className="text-[15px] font-semibold">{c.male}</span>
              <small className="text-[12.5px] text-ivory/80">{c.maleSub}</small>
            </span>
          </button>
        </div>

        <p className="mt-8 text-center text-[13px] leading-relaxed text-tinta/70">{c.note}</p>
      </Screen>
    </PaperGround>
  );
}
