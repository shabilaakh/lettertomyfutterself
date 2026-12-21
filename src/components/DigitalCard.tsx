import { Button, Screen, TopBar } from "@/components/ui";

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
    <Screen className="pb-8">
      <TopBar onBack={onBack} step={4} />
      <h2 className="mt-2 text-center font-serif text-[30px] leading-tight italic text-deep-purple">Your keepsake card.</h2>
      <p className="mx-auto mt-2 max-w-[34ch] text-center text-[14px] text-tinta/65">Kartu ini aman dibagikan. Isi suratmu tidak ada di dalamnya.</p>

      <div className="mx-auto mt-6 w-[min(70vw,290px)] rotate-[-1.5deg]">
        <div className="relative aspect-[9/16] overflow-hidden rounded-[4px] bg-deep-purple shadow-[0_28px_50px_-24px_rgba(52,34,94,0.85)]">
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
      <p className="mt-3 text-center text-[12px] text-tinta/50">Tidak bisa mengunduh? Tekan lama gambar lalu pilih Simpan.</p>

      <div className="mt-6 flex flex-col gap-3">
        <Button onClick={onDownload} disabled={!cardUrl}>
          Download My Card
        </Button>
        <Button variant="secondary" onClick={onShare} disabled={!cardUrl}>
          Share My Card
        </Button>
        <p className="min-h-5 text-center text-[13px] text-tinta/70" role="status">
          {status}
        </p>
        <Button variant="ghost" onClick={onContinue}>
          Lanjut ke pengingat →
        </Button>
      </div>
    </Screen>
  );
}
