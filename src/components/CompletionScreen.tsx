import Mark from "@/components/Mark";
import { DESCRIPTOR, INSTAGRAM_HANDLE, INSTAGRAM_URL, SHOW_TAGLINE, TAGLINE } from "@/lib/config";
import { Button, Postmark, Screen, WaxSeal } from "@/components/ui";

export default function CompletionScreen({
  status,
  onDownloadLetter,
  onDownloadCard,
  onAddCalendar,
  onShare,
  onRestart,
}: {
  status: string;
  onDownloadLetter: () => void;
  onDownloadCard: () => void;
  onAddCalendar: () => void;
  onShare: () => void;
  onRestart: () => void;
}) {
  return (
    <div className="paper-grain-light relative flex flex-1 flex-col overflow-hidden bg-deep-purple text-ivory">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_60%_at_50%_20%,rgba(103,82,160,0.5),transparent)]" aria-hidden />
      <Postmark className="pointer-events-none absolute -top-10 -right-12 h-[200px] w-[200px] rotate-[12deg] opacity-25" color="#CEB498" />
      <Screen className="relative pt-14 pb-10 text-center">
        <WaxSeal className="mx-auto h-20 w-20" />
        <h2 className="mt-7 font-serif text-[38px] leading-[1.1] italic text-white sm:text-[46px]">Some words are worth keeping.</h2>
        <span className="mx-auto my-6 block h-px w-14 bg-gold" aria-hidden />
        <p className="mx-auto max-w-[32ch] text-[16px] leading-relaxed text-ivory/85">
          Simpan surat ini. Mungkin suatu hari nanti, kamu akan membacanya dengan cara yang berbeda.
        </p>
        <p className="mx-auto mt-5 max-w-[30ch] font-serif text-[20px] leading-snug italic text-light-champagne">May Allah guide every step towards what is good.</p>

        <div className="mx-auto mt-9 grid w-full max-w-[420px] grid-cols-1 gap-2.5 sm:max-w-none sm:grid-cols-2">
          <Button variant="light" className="px-3 text-[15px]" onClick={onDownloadLetter}>
            Download My Letter
          </Button>
          <Button variant="light" className="px-3 text-[15px]" onClick={onDownloadCard}>
            Download My Card
          </Button>
          <Button variant="light" className="px-3 text-[15px]" onClick={onAddCalendar}>
            Add to Calendar
          </Button>
          <Button variant="light" className="px-3 text-[15px]" onClick={onShare}>
            Share My Card
          </Button>
        </div>
        <p className="mt-3 min-h-5 text-[13px] text-ivory/75" role="status">
          {status}
        </p>

        <div className="mt-auto flex flex-col items-center pt-10">
          <Mark className="h-11 bg-gold" label="Relax Baitullah" />
          <p className="mt-3 text-[12px] font-bold tracking-[0.3em] text-ivory">RELAX BAITULLAH</p>
          <p className="mt-1 font-serif text-[16px] italic text-ivory/80">{DESCRIPTOR}</p>
          {SHOW_TAGLINE && <p className="mt-1 text-[13px] text-ivory/70">{TAGLINE}</p>}
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center text-[13px] text-ivory/70 underline underline-offset-4">
            {INSTAGRAM_HANDLE}
          </a>
          <button onClick={onRestart} className="min-h-11 text-[13px] text-ivory/60 underline underline-offset-4">
            Tulis surat baru
          </button>
        </div>
      </Screen>
    </div>
  );
}
