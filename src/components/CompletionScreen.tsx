import { DESCRIPTOR, INSTAGRAM_HANDLE, INSTAGRAM_URL, SHOW_TAGLINE, TAGLINE } from "@/lib/config";
import { BrandName, Button, Heading, LeatherCover, Tape } from "@/components/ui";

/** Closing: back to the leather cover, with the keep-actions on a taped page. */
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
    <LeatherCover>
      <div className="screen-enter mx-auto flex w-full max-w-[560px] flex-1 flex-col py-8 pr-6 pl-[76px]">
        <BrandName onDark />
        <Heading className="mt-10 text-[clamp(40px,12vw,64px)] !leading-[1.02]">
          <span className="jr-foil inline-block">Some words are worth keeping.</span>
        </Heading>
        <p className="mt-4 text-[16px] leading-relaxed text-ivory/90">Simpan surat ini. Mungkin suatu hari nanti, kamu akan membacanya dengan cara yang berbeda.</p>

        <div className="jr-paper jr-page relative mt-8 rotate-[-1deg] px-5 pt-9 pb-5 text-tinta">
          <Tape className="-top-3 left-1/2 h-7 w-24 -translate-x-1/2 rotate-[2deg]" />
          <p className="text-center font-serif text-[20px] leading-snug italic text-deep-purple">May Allah guide every step towards what is good.</p>
          <div className="mt-5 grid grid-cols-1 gap-2.5">
            <Button onClick={onDownloadLetter}>Download My Letter</Button>
            <Button variant="secondary" onClick={onDownloadCard}>
              Download My Card
            </Button>
            <Button variant="secondary" onClick={onAddCalendar}>
              Add to Calendar
            </Button>
            <Button variant="secondary" onClick={onShare}>
              Share My Card
            </Button>
          </div>
          <p className="mt-3 min-h-5 text-center text-[13px] text-tinta/75" role="status">
            {status}
          </p>
        </div>

        <div className="mt-auto pt-10">
          <p className="text-[12px] tracking-[0.2em] text-ivory" style={{ fontFamily: "var(--font-marcellus), Georgia, serif" }}>
            RELAX BAITULLAH
          </p>
          <p className="mt-1 font-serif text-[17px] italic text-ivory/85">{DESCRIPTOR}</p>
          {SHOW_TAGLINE && <p className="mt-1 text-[13px] text-ivory/75">{TAGLINE}</p>}
          <div className="mt-4 flex flex-wrap gap-x-6 text-[13px] text-ivory/85">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory">
              {INSTAGRAM_HANDLE}
            </a>
            <button type="button" onClick={onRestart} className="min-h-11 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory">
              Tulis surat baru
            </button>
          </div>
        </div>
      </div>
    </LeatherCover>
  );
}
