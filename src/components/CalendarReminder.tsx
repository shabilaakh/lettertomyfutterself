"use client";

import { useState } from "react";
import { googleCalendarUrl } from "@/lib/generate-ics";
import { track } from "@/lib/analytics";
import { Button, Screen, TopBar } from "@/components/ui";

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
    <Screen className="pb-8">
      <TopBar onBack={onBack} step={5} />
      <h2 className="mt-4 font-serif text-[30px] leading-tight italic text-deep-purple sm:text-[36px]">A little reminder for your future self.</h2>
      <div className="mt-3 space-y-2 text-[16px] leading-relaxed text-tinta/85">
        <p>Surat ini mungkin akan terasa berbeda ketika kamu membacanya kembali.</p>
        <p>Tambahkan pengingat di kalender pribadimu untuk membukanya pada 1 Januari 2028.</p>
      </div>

      {/* Calendar leaf styled as a stamp */}
      <div className="mx-auto mt-7 w-[200px] rotate-[2deg]">
        <div className="perforated bg-paper shadow-[0_18px_30px_-20px_rgba(52,34,94,0.8)]" style={{ ["--hole" as string]: "#F6F2EE" }}>
          <div className="paper-grain-light bg-deep-purple py-2 text-center text-[11px] font-bold tracking-[0.3em] text-ivory">JANUARY</div>
          <div className="px-4 pt-2 pb-4 text-center">
            <p className="font-serif text-[84px] leading-none italic text-deep-purple">1</p>
            <p className="mt-1 text-[13px] font-semibold tracking-[0.14em] text-tinta/70">2028 · 09.00</p>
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

      <details className="mt-5 rounded-xl border border-deep-purple/12 bg-paper/70 px-4 text-[14px] text-tinta/85" open={failed}>
        <summary className="flex min-h-12 cursor-pointer items-center font-semibold text-deep-purple">File kalender tidak terbuka?</summary>
        <div className="space-y-4 pb-4 leading-relaxed">
          <div>
            <p className="font-semibold">iPhone</p>
            <p>Buka file kalender yang baru diunduh (biasanya muncul di Safari atau aplikasi Files), lalu pilih Add to Calendar.</p>
          </div>
          <div>
            <p className="font-semibold">Android</p>
            <p>Buka file yang diunduh, lalu pilih Google Calendar atau aplikasi kalender lain, cek detailnya, dan simpan.</p>
          </div>
          <div>
            <p className="font-semibold">Cara manual di Google Calendar</p>
            <ol className="list-decimal space-y-0.5 pl-5">
              <li>Buka Google Calendar, ketuk tombol +, pilih Event.</li>
              <li>Judul: Read My Letter to My Future Self.</li>
              <li>Tanggal 1 Januari 2028, pukul 09.00.</li>
              <li>Tambahkan notifikasi tepat waktu, lalu simpan.</li>
            </ol>
          </div>
          <a
            href={googleCalendarUrl()}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("calendar_google_opened")}
            className="inline-flex min-h-11 items-center font-semibold text-deep-purple underline underline-offset-4"
          >
            Atau buka langsung di Google Calendar ↗
          </a>
        </div>
      </details>
    </Screen>
  );
}
