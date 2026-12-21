"use client";

import { useState } from "react";
import { OPEN_DATE_LABEL } from "@/lib/config";
import { copyLetter, downloadLetter } from "@/lib/download-letter";
import { track } from "@/lib/analytics";
import { BinderHoles, Button, Heading, PaperGround, Screen, Tape, TopBar } from "@/components/ui";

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
    <PaperGround>
      <Screen className="pb-8">
        <TopBar onBack={onBack} step={3} />
        <Heading className="mt-4 text-[32px] text-deep-purple">
          <span className="jr-ink inline-block">A little note to your future self.</span>
        </Heading>

        <article className="jr-paper jr-page relative mt-7 rotate-[-0.6deg] pt-9 pr-6 pb-7 pl-12">
          <Tape className="-top-3 left-1/2 h-7 w-24 -translate-x-1/2 rotate-[2deg]" />
          <BinderHoles count={5} />
          <p className="font-serif text-[24px] italic text-deep-purple">Dear Future Me,</p>
          <div className="jr-ruled mt-2 font-serif text-[18px] break-words whitespace-pre-wrap text-tinta">{letter.trim()}</div>
          <p className="mt-6 text-right font-serif text-[17px] italic text-royal-purple">{OPEN_DATE_LABEL}</p>
        </article>

        <p className="mt-5 text-[13.5px] leading-relaxed text-tinta/80">
          Surat ini adalah milikmu. Relax tidak meminta atau menyimpan isi surat ini di server campaign. Unduh atau salin suratmu sebelum meninggalkan halaman ini.
        </p>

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
              className="px-1 text-[13.5px] whitespace-nowrap"
              onClick={() => {
                downloadLetter(letter);
                track("letter_downloaded");
                setStatus("File surat (.txt) sudah diunduh ke perangkatmu.");
              }}
            >
              Unduh .txt
            </Button>
          </div>
          <p className="min-h-5 text-center text-[13px] text-tinta/75" role="status">
            {status}
          </p>
        </div>
      </Screen>
    </PaperGround>
  );
}
