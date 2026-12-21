import type { Metadata } from "next";
import { Marcellus } from "next/font/google";
import "./journey.css";

// Brand Book: Marcellus is reserved for the brand name.
const marcellus = Marcellus({ variable: "--font-marcellus", weight: "400", subsets: ["latin"], display: "swap" });

// Static on purpose: sharing metadata never contains anything a user wrote.
export const metadata: Metadata = {
  title: "Before the Journey · Relax Baitullah",
  description: "A little space to reflect, prepare, and reconnect. Jurnal digital pribadi dari Relax Baitullah.",
  openGraph: {
    title: "Before the Journey",
    description: "A little space to reflect, prepare, and reconnect.",
    siteName: "Relax Baitullah",
    type: "website",
  },
};

export default function JourneyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div data-journey className={marcellus.variable}>
      {children}
    </div>
  );
}
