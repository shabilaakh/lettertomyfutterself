import Link from "next/link";
import Mark from "@/components/Mark";

export const metadata = { title: "Cara suratmu diproses · A Letter to My Future Self" };

export default function Privasi() {
  return (
    <main className="mx-auto max-w-[640px] px-6 py-12 text-tinta">
      <Mark className="h-10 bg-deep-purple" label="Relax Baitullah" />
      <h1 className="mt-6 font-serif text-[34px] leading-tight italic text-deep-purple">Cara suratmu diproses</h1>
      <p className="mt-2 text-[13px] text-tinta/60">Diperbarui Desember 2026.</p>

      <div className="mt-8 space-y-6 text-[15.5px] leading-relaxed">
        <section>
          <h2 className="font-serif text-[22px] italic text-deep-purple">Yang terjadi pada suratmu</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Suratmu hanya ada di memori browser perangkatmu selama halaman ini terbuka.</li>
            <li>Suratmu tidak dikirim ke server Relax Baitullah atau pihak lain, tidak disimpan di database, dan tidak masuk ke log.</li>
            <li>Kartu dibuat langsung di perangkatmu dan tidak memuat isi suratmu.</li>
            <li>Suratmu hilang saat tab ditutup, halaman dimuat ulang, atau kamu memilih mulai ulang.</li>
            <li>Kalau kamu mengunduh salinan surat (.txt), file itu tersimpan di perangkatmu sendiri dan menjadi tanggung jawabmu.</li>
          </ul>
        </section>
        <section>
          <h2 className="font-serif text-[22px] italic text-deep-purple">Pilihan tampilan</h2>
          <p className="mt-2">Pilihan tampilan di awal (Sakinah Edition atau Tawakkul Edition) hanya membedakan tampilan surat, bukan gender pengguna. Pilihan itu tidak disimpan, tidak dikirim, dan tidak dicatat di data statistik.</p>
        </section>
        <section>
          <h2 className="font-serif text-[22px] italic text-deep-purple">Pengingat kalender</h2>
          <p className="mt-2">File kalender (.ics) dibuat di perangkatmu dan hanya berisi judul, tanggal, dan jam pengingat. Isi suratmu tidak ikut di dalamnya. Tautan Google Calendar juga tidak memuat isi suratmu.</p>
        </section>
        <section>
          <h2 className="font-serif text-[22px] italic text-deep-purple">Data statistik</h2>
          <p className="mt-2">
            Kami memakai Vercel Web Analytics untuk menghitung kunjungan dan langkah yang diselesaikan (misalnya kartu atau file kalender diunduh), tanpa cookie. Data ini tidak memuat isi surat, jawaban refleksi, inisial, nama, atau kontakmu.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-[22px] italic text-deep-purple">Yang tidak kami minta</h2>
          <p className="mt-2">Kampanye ini tidak meminta nama, email, nomor telepon, alamat, atau akun media sosialmu, dan Relax tidak akan mengirimkan suratmu pada 2028. Simpan sendiri salinannya.</p>
        </section>
      </div>

      <Link href="/" className="mt-10 inline-flex min-h-12 items-center rounded-full bg-deep-purple px-6 text-[15px] font-semibold text-ivory">
        Kembali menulis
      </Link>
    </main>
  );
}
