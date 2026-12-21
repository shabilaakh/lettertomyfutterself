"use client";

import { useState } from "react";
import { OPEN_DATE_LABEL } from "@/lib/config";
import { copyLetter, downloadLetter } from "@/lib/download-letter";
import { track } from "@/lib/analytics";
import { Button, Screen, TopBar, WaxSeal } from "@/components/ui";

export default function LetterPreview({
  letter,
  onEdit,
  onBack,
  onGenerate,
}: {
  letter: string;
  onEdit: () => void;
  onBack: () => void;
  onGenerate: () => void;
}) {
  const [status, setStatus] = useState("");

  return (
    <Screen className="pb-8">
      <TopBar onBack={onBack} step={3} />
      <h2 className="mt-4 font-serif text-[30px] leading-tight italic text-deep-purple sm:text-[36px]">A little note to your future self.</h2>

      <article className="airmail relative mt-10 rounded-[3px] shadow-[0_18px_40px_-26px_rgba(52,34,94,0.7)]">
        <WaxSeal className="absolute -top-8 left-1/2 h-16 w-16 -translate-x-1/2" />
        <div className="px-6 pt-12 pb-7">
          <p className="font-serif text-[24px] italic text-deep-purple">Dear Future Me,</p>
          <div className="mt-4 font-serif text-[18px] leading-[1.75] break-words whitespace-pre-wrap text-tinta">{letter.trim()}</div>
          <p className="mt-8 text-right font-serif text-[17px] italic text-royal-purple">{OPEN_DATE_LABEL}</p>
        </div>
      </article>

      <div className="mt-5 rounded-xl border border-deep-purple/12 bg-paper/70 px-4 py-3 text-[13.5px] leading-relaxed text-tinta/80">
        <p>Surat ini adalah milikmu. Relax tidak meminta atau menyimpan isi surat ini di server campaign.</p>
        <p className="mt-1 text-tinta/60">Unduh atau salin suratmu sebelum meninggalkan halaman ini.</p>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <Button onClick={onGenerate}>Generate Digital Card</Button>
        <div className="grid grid-cols-3 gap-2">
          <Button variant="secondary" className="px-2 text-[14px]" onClick={onEdit}>
            Edit
          </Button>
          <Button
            variant="secondary"
            className="px-2 text-[14px]"
            onClick={async () => {
              const ok = await copyLetter(letter);
              if (ok) track("letter_copied");
              setStatus(ok ? "Surat disalin. Tempel di catatan atau aplikasi pesanmu." : "Gagal menyalin. Coba unduh sebagai file .txt.");
            }}
          >
            Copy
          </Button>
          <Button
            variant="secondary"
            className="px-2 text-[14px]"
            onClick={() => {
              downloadLetter(letter);
              track("letter_downloaded");
              setStatus("File surat (.txt) sudah diunduh ke perangkatmu.");
            }}
          >
            Unduh .txt
          </Button>
        </div>
        <p className="min-h-5 text-center text-[13px] text-tinta/70" role="status">
          {status}
        </p>
      </div>
    </Screen>
  );
}
