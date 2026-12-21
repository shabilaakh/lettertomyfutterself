import Link from "next/link";
import Mark from "@/components/Mark";

export const metadata = { title: "Cara jurnalmu disimpan · Before the Journey" };

const h2 = "font-serif text-[24px] italic text-deep-purple";

export default function PrivasiJurnal() {
  return (
    <main className="mx-auto max-w-[640px] px-6 py-12 text-tinta">
      <Mark className="h-10 bg-deep-purple" label="Relax Baitullah" />
      <h1 className="mt-6 font-serif text-[36px] leading-tight italic text-deep-purple">Cara jurnalmu disimpan</h1>
      <p className="mt-2 text-[14px] text-tinta/75">Diperbarui Desember 2026.</p>
      <div className="mt-8 space-y-7 text-[16px] leading-relaxed">
        <section>
          <h2 className={h2}>Di mana tulisanmu berada</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Tulisanmu, termasuk yang belum selesai, disimpan di browser yang kamu pakai sekarang.</li>
            <li>Tulisanmu tidak dikirim ke server Relax Baitullah atau pihak lain. Relax tidak bisa membacanya.</li>
            <li>Jurnal ini tidak muncul di perangkat atau browser lain, karena tidak ada akun.</li>
            <li>Orang yang memakai browser yang sama di perangkatmu bisa membukanya.</li>
          </ul>
        </section>
        <section>
          <h2 className={h2}>Kapan tulisanmu bisa hilang</h2>
          <p className="mt-2">
            Tulisanmu bisa hilang kalau data browser dihapus, kalau kamu memakai mode privat, atau kalau browser membersihkan data situs yang lama tidak dibuka. Browser di dalam Instagram juga punya penyimpanan sendiri. Untuk menulis jangka panjang, buka halaman ini di Safari atau Chrome.
          </p>
        </section>
        <section>
          <h2 className={h2}>Gambar Story</h2>
          <p className="mt-2">Gambar dibuat di perangkatmu dan hanya memuat teks yang kamu pilih. Gambar baru keluar dari perangkatmu kalau kamu sendiri yang membagikannya.</p>
        </section>
        <section>
          <h2 className={h2}>Data statistik</h2>
          <p className="mt-2">
            Kami memakai Vercel Web Analytics untuk menghitung kunjungan dan langkah yang dipakai, misalnya kategori yang dibuka, desain yang dipilih, atau Story yang diunduh. Isi jurnal, teks Story, dan judulmu tidak ikut tercatat.
          </p>
        </section>
        <section>
          <h2 className={h2}>Menghapus tulisan</h2>
          <p className="mt-2">Kamu bisa menghapus tulisan satu per satu di Jurnalku. Tulisan yang sudah dihapus tidak bisa dikembalikan.</p>
        </section>
      </div>
      <Link href="/before-the-journey" className="mt-10 inline-flex min-h-12 items-center rounded-full bg-deep-purple px-6 text-[15px] font-semibold text-ivory">
        Kembali ke jurnal
      </Link>
    </main>
  );
}
