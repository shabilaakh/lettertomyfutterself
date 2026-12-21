import Link from "next/link";
import Mark from "@/components/Mark";
import { BrandLockup, Button, Postmark, Screen } from "@/components/ui";

export default function WelcomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <Screen className="relative pb-8 pt-8 text-center">
        <BrandLockup />

        {/* Hero: a perforated stamp with the official brandmark, postmarked for 2028 */}
        <div className="relative mx-auto mt-10 mb-9 h-[230px] w-[220px]">
          <div
            className="stamp-in perforated paper-grain-light absolute top-2 left-4 h-[210px] w-[170px] bg-deep-purple p-3 shadow-[0_18px_30px_-18px_rgba(52,34,94,0.8)]"
            style={{ ["--hole" as string]: "#F6F2EE" }}
          >
            <div className="flex h-full flex-col items-center justify-between border border-gold/50 px-2 py-4">
              <Mark className="h-16 bg-gold" />
              <div>
                <p className="font-serif text-[40px] leading-none italic text-ivory">2028</p>
                <p className="mt-2 text-[8.5px] font-bold tracking-[0.2em] text-ivory/75">A LETTER TO MY FUTURE SELF</p>
              </div>
            </div>
          </div>
          <Postmark className="absolute -right-12 -bottom-8 h-[112px] w-[112px] rotate-[14deg] opacity-70" color="#867AA2" />
        </div>

        <h1 className="font-serif text-[42px] leading-[1.04] italic text-deep-purple sm:text-[56px]">A Letter to My Future Self</h1>
        <p className="mt-3 font-serif text-[20px] italic text-royal-purple sm:text-[24px]">Some words are meant to be kept.</p>
        <span className="mx-auto my-6 block h-px w-14 bg-gold" aria-hidden />
        <div className="mx-auto max-w-[34ch] space-y-3 text-[16px] leading-relaxed text-tinta/85">
          <p>Sebelum tahun berganti, mungkin ada doa yang ingin terus kamu panjatkan.</p>
          <p>Ada harapan yang masih ingin kamu jaga. Ada niat yang ingin kamu usahakan.</p>
          <p>Bagaimana jika hari ini kamu menuliskannya untuk dirimu di masa depan?</p>
        </div>

        <div className="mt-auto flex flex-col items-center gap-2 pt-9">
          <Button onClick={onStart}>Write Your Letter</Button>
          <Link href="/privasi" className="inline-flex min-h-11 items-center text-[13px] text-deep-purple/65 underline underline-offset-4">
            Suratmu tidak kami simpan. Baca caranya
          </Link>
        </div>
      </Screen>
    </div>
  );
}
