import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import SafeAnalytics from "@/components/SafeAnalytics";
import { IS_DRAFT } from "@/lib/config";
import "./globals.css";
import "./materials.css";

// Same Brand Book typefaces, self-hosted so a build never depends on Google Fonts.
const newsreader = localFont({
  variable: "--font-newsreader",
  src: [
    { path: "../fonts/newsreader-latin-wght-normal.woff2", style: "normal", weight: "200 800" },
    { path: "../fonts/newsreader-latin-wght-italic.woff2", style: "italic", weight: "200 800" },
  ],
});
const marcellus = localFont({ variable: "--font-marcellus", src: "../fonts/marcellus-latin-400-normal.woff2", weight: "400" });
const hanken = localFont({ variable: "--font-hanken", src: "../fonts/hanken-grotesk-latin-wght-normal.woff2", weight: "100 900" });

// Sharing metadata is static: it never contains anything a participant wrote.
export const metadata: Metadata = {
  title: "Diriku Hari Ini, Diriku yang Akan Datang · Relax Baitullah",
  description: "Percakapan kecil dengan diri sendiri.",
  robots: IS_DRAFT ? { index: false, follow: false } : undefined,
  openGraph: {
    title: "Diriku Hari Ini, Diriku yang Akan Datang",
    description: "Percakapan kecil dengan diri sendiri.",
    siteName: "Relax Baitullah",
    type: "website",
  },
  icons: { icon: "/icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#1B0F36",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${newsreader.variable} ${hanken.variable} ${marcellus.variable} antialiased`}>
      <body className="min-h-dvh">
        {children}
        <SafeAnalytics />
      </body>
    </html>
  );
}
