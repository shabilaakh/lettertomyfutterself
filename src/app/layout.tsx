import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Marcellus, Newsreader } from "next/font/google";
import SafeAnalytics from "@/components/SafeAnalytics";
import { IS_DRAFT } from "@/lib/config";
import "./globals.css";
import "./materials.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

// Brand Book: Marcellus is reserved for the brand name.
const marcellus = Marcellus({ variable: "--font-marcellus", weight: "400", subsets: ["latin"], display: "swap" });

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "swap",
});

// Sharing metadata is static: it never contains anything a participant wrote.
export const metadata: Metadata = {
  title: "A Letter to My Future Self · Relax Baitullah",
  description: "Some words are meant to be kept. Tulis surat untuk dirimu di masa depan, dibuka 1 Januari 2028.",
  robots: IS_DRAFT ? { index: false, follow: false } : undefined,
  openGraph: {
    title: "A Letter to My Future Self",
    description: "Some words are meant to be kept.",
    siteName: "Relax Baitullah",
    type: "website",
  },
  icons: { icon: "/icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#4D3E75",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${newsreader.variable} ${hanken.variable} ${marcellus.variable} antialiased`}>
      <body className="min-h-dvh">
        {IS_DRAFT && (
          <div className="bg-tinta py-1 text-center text-[10px] font-bold tracking-[0.16em] text-ivory uppercase">
            Draf uji · belum untuk publik
          </div>
        )}
        {children}
        <SafeAnalytics />
      </body>
    </html>
  );
}
