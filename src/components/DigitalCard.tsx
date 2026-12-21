import { Button, Heading, LeatherCover, Screen, TopBar } from "@/components/ui";

/** Final card preview on the leather cover, as in Before the Journey's Story preview. */
export default function DigitalCard({
  cardUrl,
  error,
  status,
  onDownload,
  onShare,
  onBack,
  onContinue,
}: {
  cardUrl: string | null;
  error: boolean;
  status: string;
  onDownload: () => void;
  onShare: () => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <LeatherCover rings={false}>
      <Screen className="pb-8">
        <TopBar onBack={onBack} step={4} onDark />
        <Heading className="mt-3 text-center text-[32px]">
          <span className="jr-foil inline-block">Your keepsake card.</span>
        </Heading>
        <p className="mx-auto mt-1 max-w-[34ch] text-center text-[14px] text-ivory/80">Kartu ini aman dibagikan. Isi suratmu tidak ada di dalamnya.</p>

        <div className="mx-auto mt-6 w-[min(72vw,300px)]">
          <div className="relative aspect-[9/16] overflow-hidden rounded-[4px] bg-tinta shadow-[0_30px_50px_-22px_rgba(10,4,24,0.95)]">
            {cardUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cardUrl} alt="Kartu A Letter to My Future Self dari Relax Baitullah" className="h-full w-full" />
            ) : (
              <div className="flex h-full items-center justify-center px-6 text-center text-[13px] text-ivory/75">
                {error ? "Kartu gagal dibuat. Coba muat ulang halaman." : "Menyiapkan kartu…"}
              </div>
            )}
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3">
          <Button variant="light" onClick={onShare} disabled={!cardUrl}>
            Share My Card
          </Button>
          <Button variant="outline-light" onClick={onDownload} disabled={!cardUrl}>
            Download My Card
          </Button>
          <p className="min-h-5 text-center text-[13px] leading-relaxed text-ivory/80" role="status">
            {status || "Di menu bagikan, pilih Instagram lalu Story. Kalau tombolnya tidak jalan, tekan lama gambar untuk menyimpannya."}
          </p>
          <button type="button" onClick={onContinue} className="min-h-11 text-[15px] font-semibold text-ivory underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory">
            Lanjut ke pengingat →
          </button>
        </div>
      </Screen>
    </LeatherCover>
  );
}
