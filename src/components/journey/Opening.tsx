import Link from "next/link";
import { Button } from "@/components/ui";
import { CATEGORIES, JOURNEYS, type CategoryId, type JourneyId } from "@/lib/journey/content";
import { Bar, BrandName, Heading, Rings, Tape } from "./parts";

/** Landing: the closed cover of a leather ring journal. */
export function Cover({ onStart, onHistory }: { onStart: () => void; onHistory: () => void }) {
  return (
    <section className="jr-leather flex flex-1 flex-col bg-[linear-gradient(135deg,#5B4C84,#4D3E75_45%,#34225E)] text-ivory">
      <span aria-hidden className="absolute inset-y-0 left-0 w-7 bg-[linear-gradient(90deg,#22143F,#4D3E75_55%,#22143F)]" />
      <Rings count={3} className="top-[8%] left-3 h-[26%]" />
      <Rings count={3} className="bottom-[8%] left-3 h-[26%]" />
      <div className="screen-enter mx-auto flex w-full max-w-[560px] flex-1 flex-col py-8 pr-6 pl-[76px]">
        <BrandName onDark />
        <div className="my-auto py-10">
          <Heading className="text-[clamp(50px,15.5vw,84px)] !leading-[0.98]">
            <span className="jr-foil inline-block">
              Before
              <br />
              the Journey
            </span>
          </Heading>
          <div className="jr-paper jr-page relative mt-10 rotate-[-1.4deg] px-6 pt-9 pb-7 text-tinta">
            <Tape className="-top-3 left-1/2 h-7 w-24 -translate-x-1/2 rotate-[2deg]" />
            <p className="font-serif text-[22px] leading-snug italic text-deep-purple">A little space to reflect, prepare, and reconnect.</p>
            <p className="mt-3 text-[15px] leading-relaxed text-tinta/85">
              Take a moment for yourself. Write what matters, reflect on what you need, and keep your thoughts along the way.
            </p>
          </div>
        </div>
        <Button variant="light" onClick={onStart}>
          Start Your Journey
        </Button>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 text-[13px] text-ivory/85">
          <button type="button" onClick={onHistory} className="min-h-11 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory">
            Buka jurnalku
          </button>
          <Link href="/before-the-journey/privasi" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory">
            Cara jurnalmu disimpan
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Two-tone editorial split: one half per journey. */
export function JourneyChoice({ onChoose, onBack, onHistory }: { onChoose: (j: JourneyId) => void; onBack: () => void; onHistory: () => void }) {
  return (
    <section className="screen-enter flex flex-1 flex-col">
      <div className="jr-paper jr-grid flex flex-1 flex-col bg-ivory [--grid:rgba(77,62,117,0.07)]">
        <div className="mx-auto flex w-full max-w-[640px] flex-1 flex-col px-6 pb-10">
          <Bar onBack={onBack} onHistory={onHistory} />
          <Heading className="mt-3 text-[20px] text-tinta/80">Choose your journey</Heading>
          <Half id="reflection" onChoose={onChoose} />
        </div>
      </div>
      <div className="jr-leather flex flex-1 flex-col bg-deep-purple">
        <div className="mx-auto flex w-full max-w-[640px] flex-1 flex-col px-6 py-10">
          <Half id="preparation" onChoose={onChoose} dark />
        </div>
      </div>
    </section>
  );
}

function Half({ id, onChoose, dark = false }: { id: JourneyId; onChoose: (j: JourneyId) => void; dark?: boolean }) {
  const j = JOURNEYS[id];
  const [first, second] = j.name.split(" ");
  return (
    <div className="my-auto pt-6">
      <h2 className={`font-serif text-[clamp(42px,12.5vw,64px)] leading-none italic ${dark ? "text-champagne" : "text-deep-purple"}`}>
        <span className={`inline-block ${dark ? "jr-foil" : "jr-ink"}`}>
          {first}
          <br />
          {second}
        </span>
      </h2>
      <p className={`mt-3 mb-6 max-w-[34ch] text-[16px] leading-relaxed ${dark ? "text-ivory/90" : "text-tinta/85"}`}>{j.line}</p>
      <Button variant={dark ? "light" : "primary"} className="sm:w-auto" onClick={() => onChoose(id)}>
        {j.cta}
      </Button>
    </div>
  );
}

export function CategoryList({
  journey,
  onSwitch,
  onOpen,
  onBack,
  onHistory,
}: {
  journey: JourneyId;
  onSwitch: (j: JourneyId) => void;
  onOpen: (c: CategoryId) => void;
  onBack: () => void;
  onHistory: () => void;
}) {
  return (
    <section className="screen-enter mx-auto flex w-full max-w-[640px] flex-1 flex-col px-6 pb-12">
      <Bar onBack={onBack} onHistory={onHistory} />
      <div role="group" aria-label="Pilih journey" className="mt-3 grid grid-cols-2 rounded-full border border-deep-purple/25 bg-paper p-1">
        {(Object.keys(JOURNEYS) as JourneyId[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === journey}
            onClick={() => onSwitch(id)}
            className={`min-h-11 rounded-full text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-purple ${id === journey ? "bg-deep-purple text-ivory" : "text-deep-purple"}`}
          >
            {JOURNEYS[id].name.split(" ")[0]}
          </button>
        ))}
      </div>
      <Heading className="mt-9 text-[38px] text-deep-purple">
        <span className="jr-ink inline-block">What would you like to write?</span>
      </Heading>
      <ul className="mt-7 space-y-6">
        {CATEGORIES.filter((c) => c.journey === journey).map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => onOpen(c.id)}
              className="perforated group block w-full bg-paper px-6 py-6 text-left shadow-[0_16px_30px_-22px_rgba(52,34,94,0.8)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-deep-purple"
            >
              <span className="block font-serif text-[25px] leading-tight italic text-deep-purple">{c.name}</span>
              <span className="mt-1 block text-[15px] text-tinta/80">{c.hint}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
