"use client";

import { useState } from "react";
import CalendarHelp from "@/components/CalendarHelp";
import { Button, Heading, PaperGround, Screen, Tape, TopBar } from "@/components/ui";

export default function CalendarReminder({
  onAddCalendar,
  onBack,
  onDone,
}: {
  onAddCalendar: () => boolean;
  onBack: () => void;
  onDone: () => void;
}) {
  const [downloaded, setDownloaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <PaperGround>
    <Screen className="pb-8">
      <TopBar onBack={onBack} step={5} />
      <Heading className="mt-4 text-[32px] text-deep-purple sm:text-[36px]">
        <span className="jr-ink inline-block">A little reminder for your future self.</span>
      </Heading>
      <div className="mt-3 space-y-2 text-[16px] leading-relaxed text-tinta/85">
        <p>Surat ini mungkin akan terasa berbeda ketika kamu membacanya kembali.</p>
        <p>Tambahkan pengingat di kalender pribadimu untuk membukanya pada 1 Januari 2028.</p>
      </div>

      {/* Calendar leaf: leather tab and lit paper, taped down */}
      <div className="relative mx-auto mt-8 w-[200px] rotate-[2deg]">
        <Tape className="-top-3 left-1/2 z-10 h-7 w-20 -translate-x-1/2 rotate-[-4deg]" />
        <div className="jr-page overflow-hidden">
          <div className="jr-leather bg-deep-purple py-2.5 text-center text-[11px] font-bold tracking-[0.3em] text-ivory">JANUARY</div>
          <div className="jr-paper px-4 pt-2 pb-4 text-center">
            <p className="font-serif text-[84px] leading-none italic text-deep-purple">
              <span className="jr-ink inline-block">1</span>
            </p>
            <p className="mt-1 text-[13px] font-semibold tracking-[0.14em] text-tinta/75">2028 · 09.00</p>
          </div>
        </div>
      </div>
      <p className="mt-4 text-center text-[12px] text-tinta/55">Pukul 09.00 waktu di perangkatmu · 15 menit · pengingat tepat waktu</p>

      <div className="mt-7 flex flex-col gap-3">
        <Button
          onClick={() => {
            const ok = onAddCalendar();
            setDownloaded(ok);
            setFailed(!ok);
          }}
        >
          Add to Calendar
        </Button>
        {downloaded && (
          <p className="text-center text-[13.5px] text-tinta/80" role="status">
            File kalender sudah diunduh. Buka file itu, lalu pilih Tambahkan ke Kalender.
          </p>
        )}
        {failed && (
          <p className="text-center text-[13.5px] text-tinta/80" role="status">
            File kalender belum bisa dibuat di browser ini. Pakai cara manual di bawah.
          </p>
        )}
        <Button variant={downloaded ? "secondary" : "ghost"} onClick={onDone}>
          {downloaded ? "Continue" : "Maybe Later"}
        </Button>
      </div>

      <CalendarHelp open={failed} />
    </Screen>
    </PaperGround>
  );
}
