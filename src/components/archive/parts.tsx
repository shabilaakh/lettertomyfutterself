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
      {/* Relax calligraphy as a barely-there watermark; it stays put while the page scrolls */}
      <span aria-hidden className="ar-calligraphy pointer-events-none fixed -right-[34vw] bottom-[-6vh] aspect-[1000/957] w-[118vw] sm:-right-24 sm:w-[min(62vw,820px)]" />
      <span aria-hidden className="pointer-events-none absolute -top-40 -left-24 h-[420px] w-[420px] rounded-full bg-[#5B4C84] opacity-35 blur-[110px]" />
      {children}
    </section>
  );
}

export function AScreen({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`screen-enter relative mx-auto flex w-full max-w-[544px] flex-1 flex-col px-8 ${className}`}>{children}</div>;
}

/** Campaign logo left, brand logo right: equal width, supplied artwork only. */
export function Logos() {
  return (
    <header className="flex items-center justify-between gap-6 pt-9 sm:pt-12">
      <Image src="/brand/before-the-journey.png" alt="Before the Journey" width={900} height={352} priority unoptimized className="h-auto w-[88px] sm:w-[100px]" />
      <Image src="/brand/relax-white.png" alt="Relax Baitullah, umrah &amp; hajj" width={900} height={428} priority unoptimized className="h-auto w-[88px] sm:w-[100px]" />
    </header>
  );
}

export function ABar({ onBack, back }: { onBack?: () => void; back: string }) {
  return (
    <div className="flex min-h-11 items-center justify-between pt-5 sm:pt-8">
      {onBack ? (
        <button type="button" onClick={onBack} className="-ml-2 flex min-h-11 min-w-11 items-center gap-1 rounded-full px-2 text-[13px] text-ivory/85 hover:text-ivory focus-visible:outline-2 focus-visible:outline-ivory">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
            <path d="M16 10H4m5-5-5 5 5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {back}
        </button>
      ) : (
        <span />
      )}
      <Mark className="h-7 bg-ivory" label="Relax Baitullah" />
    </div>
  );
}

const STEPS = 12;
/** The winding road: x and y for any point t between 0 (start) and 1 (the letter). */
const road = (t: number) => [16 + t * 440, 34 + 15 * Math.sin(t * Math.PI * 4)] as const;
const trace = (to: number) => {
  const n = Math.max(2, Math.round(to * 96));
  return Array.from({ length: n + 1 }, (_, i) => road((i / n) * to).map((v) => v.toFixed(1)).join(" ")).join("L");
};
const WHOLE_ROAD = `M${trace(1)}`;

/**
 * Progress as a journey map: twelve steps on one road, an eight-pointed star at each of the
 * four stages, and the letter as the destination. `at` is 0 before the first question.
 */
export function JourneyMap({ at, arrived = false, label, className = "" }: { at: number; arrived?: boolean; label: string; className?: string }) {
  const here = arrived ? 1 : Math.max(0, at - 1) / STEPS;
  return (
    <div role="progressbar" aria-label="A Letter to My Future Self" aria-valuemin={0} aria-valuemax={STEPS} aria-valuenow={arrived ? STEPS : at} aria-valuetext={label} className={className}>
      <svg viewBox="0 0 480 68" fill="none" className="block h-auto w-full overflow-visible" aria-hidden>
        <path d={WHOLE_ROAD} stroke="#F6F2EE" strokeOpacity=".34" strokeWidth="2" strokeDasharray="1 8" strokeLinecap="round" />
        {here > 0 && <path d={`M${trace(here)}`} stroke="#CEB498" strokeWidth="2.4" strokeLinecap="round" />}
        {Array.from({ length: STEPS }, (_, i) => {
          const [x, y] = road(i / STEPS);
          const passed = arrived || i < at - 1;
          const now = !arrived && i === at - 1;
          const fill = passed || now ? "#CEB498" : "#1B0F36";
          const stroke = passed || now ? "#CEB498" : "rgba(246,242,238,.6)";
          const star = i % 3 === 0;
          const s = now ? 7.5 : 6;
          return (
            <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
              {now && <circle r="17" fill="#CEB498" fillOpacity=".2" className="ar-here" />}
              {star ? (
                <>
                  <rect x={-s} y={-s} width={s * 2} height={s * 2} fill={fill} stroke={stroke} strokeWidth="1.6" />
                  <rect x={-s} y={-s} width={s * 2} height={s * 2} fill={fill} stroke={stroke} strokeWidth="1.6" transform="rotate(45)" />
                  <rect x={-s + 0.9} y={-s + 0.9} width={s * 2 - 1.8} height={s * 2 - 1.8} fill={fill} />
                </>
              ) : (
                <circle r={now ? 7 : 3.6} fill={fill} stroke={stroke} strokeWidth="1.6" />
              )}
              {now && <circle r="2.6" fill="#1B0F36" />}
            </g>
          );
        })}
        {/* Destination: the letter */}
        <g transform="translate(456 34)" stroke={arrived ? "#CEB498" : "rgba(246,242,238,.75)"} strokeWidth="1.8" strokeLinejoin="round">
          {arrived && <circle r="24" fill="#CEB498" fillOpacity=".2" stroke="none" className="ar-here" />}
          <rect x="-15" y="-10.5" width="30" height="21" rx="3" fill={arrived ? "#CEB498" : "#1B0F36"} />
          <path d="m-14-8.5 14 10.5 14-10.5" stroke={arrived ? "#1B0F36" : undefined} />
        </g>
      </svg>
    </div>
  );
}

/** Grotesk heading; `lead` is set muted, `rest` bright, `accent` in Newsreader Italic. */
export function AHeading({ lead, rest, accent, className = "", stack = false }: { lead?: string; rest?: string; accent?: string; className?: string; stack?: boolean }) {
  return (
    <h1 tabIndex={-1} data-heading className={`break-words outline-none font-sans font-semibold tracking-[-0.02em] leading-[1.1] ${className}`}>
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
