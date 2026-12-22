/**
 * Screen copy shared by both looks (journal and archive), so the two versions always say the same thing.
 */
import { OPEN_DATE_LABEL } from "./config";

export const COPY = {
  choose: {
    title: "Before you begin.",
    body: "Pilih tampilan yang paling cocok untukmu. Isi dan langkahnya sama.",
    female: "Sakinah Edition",
    femaleSub: "Lembut & hangat",
    male: "Tawakkul Edition",
    maleSub: "Elegan & tenang",
    note: "Pilihan hanya membedakan tampilan surat, bukan gender pengguna. Pilihan ini tidak disimpan dan tidak dicatat.",
  },
  welcome: {
    title: ["A Letter to", "My Future Self"],
    sub: "Some words are meant to be kept.",
    body: [
      "Sebelum tahun berganti, mungkin ada doa yang ingin terus kamu panjatkan.",
      "Ada harapan yang masih ingin kamu jaga. Ada niat yang ingin kamu usahakan.",
      "Bagaimana jika hari ini kamu menuliskannya untuk dirimu di masa depan?",
    ],
    cta: "Write Your Letter",
    privacy: "Suratmu tidak kami simpan. Baca caranya",
    switchLook: "Ganti tampilan",
  },
  reflection: {
    title: "Take a moment.",
    body: "Apa yang ingin kamu ingat ketika membaca surat ini nanti?",
    hint: "Pilih satu kalau membantu, atau langsung lanjut menulis.",
    cta: "Continue Writing",
  },
  editor: {
    title: "Dear Future Me,",
    body: "Tuliskan sesuatu yang ingin kamu ingat ketika membaca surat ini nanti.",
    hint: "Tidak harus sempurna. Ambil waktumu.",
    note: "Suratmu hanya ada di halaman ini dan tidak dikirim ke Relax. Memuat ulang atau menutup halaman akan menghapusnya.",
    cta: "Preview My Letter",
  },
  preview: {
    title: "A little note to your future self.",
    salutation: "Dear Future Me,",
    date: OPEN_DATE_LABEL,
    notice:
      "Surat ini adalah milikmu. Relax tidak meminta atau menyimpan isi surat ini di server campaign. Unduh atau salin suratmu sebelum meninggalkan halaman ini.",
    generate: "Generate Digital Card",
    edit: "Edit",
    copy: "Copy",
    txt: "Unduh .txt",
    copied: "Surat disalin. Tempel di catatan atau aplikasi pesanmu.",
    copyFailed: "Gagal menyalin. Coba unduh sebagai file .txt.",
    downloaded: "File surat (.txt) sudah diunduh ke perangkatmu.",
  },
  card: {
    title: "Your keepsake card.",
    sub: "Kartu ini aman dibagikan. Isi suratmu tidak ada di dalamnya.",
    alt: "Kartu A Letter to My Future Self dari Relax Baitullah",
    loading: "Menyiapkan kartu…",
    failed: "Kartu gagal dibuat. Coba muat ulang halaman.",
    share: "Share My Card",
    download: "Download My Card",
    hint: "Di menu bagikan, pilih Instagram lalu Story. Kalau tombolnya tidak jalan, tekan lama gambar untuk menyimpannya.",
    next: "Lanjut ke pengingat →",
  },
  reminder: {
    title: "A little reminder for your future self.",
    body: [
      "Surat ini mungkin akan terasa berbeda ketika kamu membacanya kembali.",
      "Tambahkan pengingat di kalender pribadimu untuk membukanya pada 1 Januari 2028.",
    ],
    month: "JANUARY",
    day: "1",
    yearTime: "2028 · 09.00",
    timeNote: "Pukul 09.00 waktu di perangkatmu · 15 menit · pengingat tepat waktu",
    add: "Add to Calendar",
    later: "Maybe Later",
    next: "Continue",
    done: "File kalender sudah diunduh. Buka file itu, lalu pilih Tambahkan ke Kalender.",
    failed: "File kalender belum bisa dibuat di browser ini. Pakai cara manual di bawah.",
    helpTitle: "File kalender tidak terbuka?",
  },
  completion: {
    title: "Some words are worth keeping.",
    body: "Simpan surat ini. Mungkin suatu hari nanti, kamu akan membacanya dengan cara yang berbeda.",
    prayer: "May Allah guide every step towards what is good.",
    letter: "Download My Letter",
    card: "Download My Card",
    calendar: "Add to Calendar",
    share: "Share My Card",
    restart: "Tulis surat baru",
  },
} as const;
