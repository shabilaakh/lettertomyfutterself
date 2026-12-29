import Image from "next/image";
import Mark from "@/components/Mark";

/*
 * "Archive" look: a dark Brand Book purple desk, frosted glass panels, and an ivory archive
 * folder held with a paper clip and binder clip. Headings in Hanken Grotesk with one
 * Newsreader Italic phrase; gold only as a flat accent, never for small text.
 */

export function ArchiveGround({ children }: { children: React.ReactNode }) {
  return (
    <section className="ar-ground relative flex flex-1 flex-col overflow-clip bg-[#1B0F36] text-ivory">
      {/* Two soft rounded-diamond outlines, from the reference boards */}
      <svg aria-hidden className="pointer-events-none absolute -right-28 top-[38%] w-[460px] opacity-70" viewBox="0 0 460 460" fill="none">
        <rect x="120" y="60" width="240" height="240" rx="56" transform="rotate(45 240 180)" stroke="url(#ar-edge)" strokeWidth="1.2" />
        <rect x="190" y="150" width="240" height="240" rx="56" transform="rotate(45 310 270)" stroke="url(#ar-edge)" strokeWidth="1.2" />
        <defs>
          <linearGradient id="ar-edge" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F6F2EE" stopOpacity=".28" />
            <stop offset="1" stopColor="#F6F2EE" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      <span aria-hidden className="pointer-events-none absolute -top-40 -left-24 h-[420px] w-[420px] rounded-full bg-[#5B4C84] opacity-35 blur-[110px]" />
      {children}
    </section>
  );
}

export function AScreen({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`screen-enter relative mx-auto flex w-full max-w-[544px] flex-1 flex-col px-8 ${className}`}>{children}</div>;
}

/** Campaign logo left, brand logo right: equal visual height, supplied artwork only. */
export function Logos() {
  return (
    <header className="flex items-center justify-between gap-6 pt-9 sm:pt-12">
      <Image src="/brand/before-the-journey.png" alt="Before the Journey" width={900} height={352} priority unoptimized className="h-auto w-[116px] sm:w-[132px]" />
      <Image src="/brand/relax-white.png" alt="Relax Baitullah, umrah &amp; hajj" width={900} height={428} priority unoptimized className="h-auto w-[92px] sm:w-[104px]" />
    </header>
  );
}

export function ABar({ onBack, back, value, max, pill, label }: { onBack?: () => void; back: string; value: number; max: number; pill: string; label: string }) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center pt-5 sm:pt-8">
      {onBack ? (
        <button type="button" onClick={onBack} className="-ml-2 flex min-h-11 min-w-11 items-center justify-self-start gap-1 rounded-full px-2 text-[13px] text-ivory/85 hover:text-ivory focus-visible:outline-2 focus-visible:outline-ivory">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
            <path d="M16 10H4m5-5-5 5 5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {back}
        </button>
      ) : (
        <span />
      )}
      <Mark className="h-6 bg-ivory" label="Relax Baitullah" />
      <div className="flex items-center justify-self-end gap-2" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
        <span className="relative block h-[3px] w-10 overflow-hidden rounded-full bg-ivory/15 min-[400px]:w-14">
          <span className="absolute inset-y-0 left-0 rounded-full bg-gold transition-[width] duration-300" style={{ width: `${(value / max) * 100}%` }} />
        </span>
        <span className="rounded-full bg-ivory px-2 py-0.5 text-[11px] font-semibold text-tinta tabular-nums">{pill}</span>
      </div>
    </div>
  );
}

/** Grotesk heading; `lead` is set muted, `rest` bright, `accent` in Newsreader Italic. */
export function AHeading({ lead, rest, accent, className = "", stack = false }: { lead?: string; rest?: string; accent?: string; className?: string; stack?: boolean }) {
  return (
    <h1 tabIndex={-1} data-heading className={`outline-none font-sans font-semibold tracking-[-0.02em] leading-[1.1] ${className}`}>
      {lead && <span className={`ar-fade ${stack ? "block" : ""}`}>{lead} </span>}
      {rest && <span className="text-ivory">{rest}</span>}
      {accent && <span className="font-serif font-normal tracking-normal italic text-light-champagne"> {accent}</span>}
    </h1>
  );
}

export function Glass({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`ar-glass rounded-[28px] ${className}`}>{children}</div>;
}

export function AButton({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "glass" | "dark" | "ghost" }) {
  const base =
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-6 text-[14px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40";
  const styles = {
    primary: "bg-ivory text-tinta shadow-[0_18px_30px_-18px_rgba(0,0,0,0.9)] hover:bg-white focus-visible:outline-ivory",
    glass: "ar-glass text-ivory hover:bg-white/10 focus-visible:outline-ivory",
    dark: "bg-tinta text-ivory hover:bg-deep-purple focus-visible:outline-tinta",
    ghost: "min-h-11 text-ivory/85 underline-offset-4 hover:underline focus-visible:outline-ivory",
  }[variant];
  return (
    <button type="button" className={`${base} ${styles} ${className}`} {...props}>
      {children}
    </button>
  );
}

/** The flat gold arrow block, the one accent per screen. */
export function GoldArrow({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <div className="flex items-stretch gap-2">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="ar-glass flex min-h-13 flex-1 items-center rounded-2xl px-5 text-left text-[14px] font-semibold text-ivory transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory disabled:cursor-not-allowed disabled:opacity-40"
      >
        {label}
      </button>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden
        className="flex min-h-13 w-[64px] items-center justify-center rounded-2xl bg-gold text-tinta transition hover:bg-light-champagne disabled:cursor-not-allowed disabled:opacity-40"
      >
        <svg width="28" height="13" viewBox="0 0 34 16" fill="none">
          <path d="M1 8h31m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}

export function PaperClip({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden className={`absolute drop-shadow-[0_3px_2px_rgba(0,0,0,0.35)] ${className}`} width="18" height="64" viewBox="0 0 22 78" fill="none">
      <defs>
        <linearGradient id="ar-steel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8E8A96" />
          <stop offset=".45" stopColor="#F4F2F6" />
          <stop offset="1" stopColor="#77737F" />
        </linearGradient>
      </defs>
      <path d="M15 22V62a5 5 0 0 1-10 0V12a8 8 0 0 1 16 0v52a10 10 0 0 1-20 0V24" stroke="url(#ar-steel)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function BinderClip({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden className={`absolute drop-shadow-[0_4px_3px_rgba(0,0,0,0.45)] ${className}`} width="50" height="34" viewBox="0 0 64 44" fill="none">
      <path d="M4 8 22 22M4 36 22 22" stroke="#C9C5CF" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M4 8h0M4 36h0" stroke="#C9C5CF" strokeWidth="6" strokeLinecap="round" />
      <rect x="22" y="6" width="38" height="32" rx="4" fill="#2A2040" />
      <rect x="22" y="6" width="38" height="32" rx="4" fill="url(#ar-clip)" opacity=".55" />
      <defs>
        <linearGradient id="ar-clip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F6F2EE" stopOpacity=".5" />
          <stop offset=".5" stopColor="#F6F2EE" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".4" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Rubber-stamp postmark in ink colour. */
export function InkPostmark({ className = "", date = "01 · 01 · 2028" }: { className?: string; date?: string }) {
  return (
    <svg aria-hidden className={`absolute ${className}`} width="96" height="96" viewBox="0 0 118 118" fill="none">
      <g stroke="#34225E" strokeOpacity=".62" fill="none">
        <circle cx="59" cy="59" r="52" strokeWidth="2" />
        <circle cx="59" cy="59" r="36" strokeWidth="1.2" />
      </g>
      <path id="ar-pm" d="M59 59m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" fill="none" />
      <text fill="#34225E" fillOpacity=".62" fontSize="9.5" fontWeight="700" letterSpacing="2.6" fontFamily="var(--font-hanken), Arial, sans-serif">
        <textPath href="#ar-pm">RELAX BAITULLAH · LETTER ARCHIVE ·</textPath>
      </text>
      <text x="59" y="56" textAnchor="middle" fill="#34225E" fillOpacity=".7" fontSize="9" fontWeight="700" letterSpacing="1" fontFamily="var(--font-hanken), Arial, sans-serif">
        OPEN ON
      </text>
      <text x="59" y="70" textAnchor="middle" fill="#34225E" fillOpacity=".7" fontSize="9.5" fontWeight="700" fontFamily="var(--font-hanken), Arial, sans-serif">
        {date}
      </text>
    </svg>
  );
}

/** Ivory archive folder with a tab, typed labels, paper clip and binder clip. */
export function Folder({
  children,
  label = "[ 01 ]",
  meta = "Personal file",
  className = "",
  clip = true,
}: {
  children: React.ReactNode;
  label?: string;
  meta?: string;
  className?: string;
  clip?: boolean;
}) {
  return (
    <div className={`relative pt-6 ${className}`}>
      {/* tab */}
      <span aria-hidden className="ar-folder absolute top-0 left-0 h-9 w-[44%] rounded-t-[14px]" />
      <div className="ar-folder relative rounded-[18px] rounded-tl-none px-7 pt-6 pb-7 text-tinta">
        <div className="flex items-start justify-between text-[10px] font-semibold tracking-[0.16em] text-tinta/75 uppercase">
          <span>{label}</span>
          <span>{meta}</span>
        </div>
        {children}
      </div>
      {clip && (
        <>
          <PaperClip className="top-0 left-[50%] rotate-[4deg]" />
          <BinderClip className="top-[46%] -right-3" />
        </>
      )}
    </div>
  );
}
