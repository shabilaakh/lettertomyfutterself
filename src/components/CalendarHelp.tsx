"use client";

import { googleCalendarUrl } from "@/lib/generate-ics";
import { track } from "@/lib/analytics";
import { COPY } from "@/lib/copy";

/** Manual calendar steps, shared by both looks. */
export default function CalendarHelp({ open, dark = false }: { open: boolean; dark?: boolean }) {
  const box = dark ? "ar-glass rounded-2xl text-ivory/85" : "jr-paper rounded-xl border border-deep-purple/12 bg-paper text-tinta/85";
  const accent = dark ? "text-ivory" : "text-deep-purple";
  return (
    <details className={`mt-5 px-4 text-[14px] ${box}`} open={open}>
      <summary className={`flex min-h-12 cursor-pointer items-center font-semibold ${accent}`}>{COPY.reminder.helpTitle}</summary>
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
            className={`inline-flex min-h-11 items-center font-semibold underline underline-offset-4 ${accent}`}
          >
            Atau buka langsung di Google Calendar ↗
          </a>
        </div>
    </details>
  );
}
