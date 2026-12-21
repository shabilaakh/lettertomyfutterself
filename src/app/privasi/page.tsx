import Link from "next/link";
import Image from "next/image";

export const metadata = { title: "Cara suratmu diproses · A Letter to My Future Self" };

export default function Privasi() {
  return (
    <main className="mx-auto max-w-[640px] px-6 py-12 text-tinta">
      <Image src="/brand/mark-purple.png" alt="Relax Baitullah" width={600} height={596} className="h-10 w-auto" />
      <h1 className="mt-6 font-serif text-[34px] leading-tight italic text-deep-purple">Cara suratmu diproses</h1>
      <p className="mt-2 text-[13px] text-tinta/60">Berlaku untuk mode Create My Card. Diperbarui Desember 2026.</p>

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
          <h2 className="font-serif text-[22px] italic text-deep-purple">Inisial atau nama samaran</h2>
          <p className="mt-2">Opsional. Hanya dipakai untuk menuliskannya di kartu, di perangkatmu. Tidak dikirim ke kami.</p>
        </section>
        <section>
          <h2 className="font-serif text-[22px] italic text-deep-purple">Data statistik</h2>
          <p className="mt-2">
            Kami memakai Vercel Web Analytics untuk menghitung kunjungan dan langkah yang diselesaikan (misalnya kartu dibuat atau diunduh), tanpa cookie. Data ini tidak memuat isi surat, jawaban refleksi, inisial, nama, atau kontakmu.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-[22px] italic text-deep-purple">Save Until 2028</h2>
          <p className="mt-2">
            Pilihan menyimpan surat sampai 2028 belum tersedia. Kami hanya akan membukanya setelah persetujuan penyimpanan, verifikasi email, enkripsi, dan mekanisme penghapusan siap, sesuai UU Pelindungan Data Pribadi.
          </p>
        </section>
      </div>

      <Link href="/" className="mt-10 inline-flex min-h-12 items-center rounded-full bg-deep-purple px-6 text-[15px] font-semibold text-ivory">
        Kembali menulis
      </Link>
    </main>
  );
}
