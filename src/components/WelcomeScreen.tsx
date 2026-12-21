import Link from "next/link";
import { BrandName, Button, Heading, LeatherCover, Tape } from "@/components/ui";

/** Landing: the closed cover of a leather ring journal, as in Before the Journey. */
export default function WelcomeScreen({ onStart, onSwitch }: { onStart: () => void; onSwitch: () => void }) {
  return (
    <LeatherCover>
      <div className="screen-enter mx-auto flex w-full max-w-[560px] flex-1 flex-col py-8 pr-6 pl-[76px]">
        <BrandName onDark />
        <div className="my-auto py-9">
          <Heading className="text-[clamp(44px,13.5vw,76px)] !leading-[0.98]">
            <span className="jr-foil inline-block">
              A Letter to
              <br />
              My Future Self
            </span>
          </Heading>
          <div className="jr-paper jr-page relative mt-9 rotate-[-1.4deg] px-6 pt-9 pb-7 text-tinta">
            <Tape className="-top-3 left-1/2 h-7 w-24 -translate-x-1/2 rotate-[2deg]" />
            <p className="font-serif text-[22px] leading-snug italic text-deep-purple">Some words are meant to be kept.</p>
            <div className="mt-3 space-y-2 text-[15px] leading-relaxed text-tinta/85">
              <p>Sebelum tahun berganti, mungkin ada doa yang ingin terus kamu panjatkan.</p>
              <p>Ada harapan yang masih ingin kamu jaga. Ada niat yang ingin kamu usahakan.</p>
              <p>Bagaimana jika hari ini kamu menuliskannya untuk dirimu di masa depan?</p>
            </div>
          </div>
        </div>
        <Button variant="light" onClick={onStart}>
          Write Your Letter
        </Button>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 text-[13px] text-ivory/85">
          <Link href="/privasi" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory">
            Suratmu tidak kami simpan. Baca caranya
          </Link>
          <button type="button" onClick={onSwitch} className="min-h-11 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory">
            Ganti tampilan
          </button>
        </div>
      </div>
    </LeatherCover>
  );
}
