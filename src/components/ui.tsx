import Mark from "@/components/Mark";

/* Shared building blocks for the microsite, all in Brand Book V3 colours and type. */

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "light" }) {
  const base =
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold tracking-[0.01em] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-purple disabled:cursor-not-allowed disabled:opacity-40";
  const styles = {
    primary: "bg-deep-purple text-ivory shadow-[0_10px_24px_-14px_rgba(52,34,94,0.9)] hover:bg-royal-purple active:bg-tinta",
    secondary: "border border-deep-purple/30 bg-paper/80 text-deep-purple hover:border-deep-purple/60",
    ghost: "min-h-11 text-deep-purple/80 underline-offset-4 hover:underline",
    light: "bg-ivory text-tinta hover:bg-paper focus-visible:outline-ivory",
  }[variant];
  return (
    <button className={`${base} ${styles} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`font-sans text-[12px] font-bold uppercase tracking-[0.22em] text-deep-purple/75 ${className}`}>{children}</p>;
}

/** Brandmark + typeset brand name (decision 21 Dec: no horizontal logo until the descriptor is corrected). */
export function BrandLockup({ onDark = false, size = "md" }: { onDark?: boolean; size?: "sm" | "md" }) {
  return (
    <div className="flex items-center justify-center gap-3">
      <Mark className={`${size === "sm" ? "h-8" : "h-10"} ${onDark ? "bg-gold" : "bg-deep-purple"}`} label="Relax Baitullah" />
      <span className={`h-7 w-px ${onDark ? "bg-ivory/30" : "bg-deep-purple/25"}`} aria-hidden />
      <p className={`text-left font-sans text-[11px] leading-[1.35] font-bold tracking-[0.26em] ${onDark ? "text-ivory" : "text-deep-purple"}`}>
        RELAX
        <br />
        BAITULLAH
      </p>
    </div>
  );
}

export function TopBar({ onBack, step }: { onBack?: () => void; step: number }) {
  return (
    <div className="flex h-14 items-center justify-between">
      {onBack ? (
        <button
          onClick={onBack}
          className="-ml-2 flex min-h-11 min-w-11 items-center gap-1 rounded-full px-2 text-sm text-deep-purple/80 hover:text-deep-purple focus-visible:outline-2 focus-visible:outline-deep-purple"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
            <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Kembali
        </button>
      ) : (
        <span />
      )}
      <Mark className="h-7 bg-deep-purple" label="Relax Baitullah" />
      <StepDots step={step} />
    </div>
  );
}

function StepDots({ step }: { step: number }) {
  return (
    <div className="flex w-[76px] items-center justify-end gap-1.5" aria-label={`Langkah ${step} dari 5`} role="img">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`h-1.5 rounded-full transition-all ${i === step ? "w-4 bg-deep-purple" : i < step ? "w-1.5 bg-deep-purple/60" : "w-1.5 bg-deep-purple/20"}`} />
      ))}
    </div>
  );
}

export function Screen({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`screen-enter mx-auto flex w-full max-w-[640px] flex-1 flex-col px-6 ${className}`}>{children}</section>;
}

/** Circular postmark with text on a path. Decorative only. */
export function Postmark({ className = "", text = "A LETTER TO MY FUTURE SELF · 1 JANUARY 2028 ·", color = "#4D3E75" }: { className?: string; text?: string; color?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <defs>
        <path id="pm-circle" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
      </defs>
      <circle cx="100" cy="100" r="92" fill="none" stroke={color} strokeWidth="2.5" />
      <circle cx="100" cy="100" r="58" fill="none" stroke={color} strokeWidth="1.5" />
      <text fill={color} style={{ fontFamily: "var(--font-hanken), Arial, sans-serif", fontSize: 15, fontWeight: 700, letterSpacing: "0.18em" }}>
        <textPath href="#pm-circle">{text}</textPath>
      </text>
      <g stroke={color} strokeWidth="2" fill="none">
        <path d="M70 92 q15 -8 30 0 t30 0" />
        <path d="M70 108 q15 -8 30 0 t30 0" />
      </g>
    </svg>
  );
}

/** Wax-seal roundel holding the official brandmark. */
export function WaxSeal({ className = "" }: { className?: string }) {
  return (
    <div className={`relative grid place-items-center ${className}`} aria-hidden>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full drop-shadow-[0_6px_10px_rgba(52,34,94,0.35)]">
        <path
          d="M50 3c6 0 8 4 13 5s10-2 14 2 2 9 5 13 8 5 9 11-3 8-3 13 4 9 2 14-7 5-10 9-2 10-7 12-9-1-14 1-8 6-13 6-8-4-13-6-10 0-14-3-2-9-5-13-8-5-9-10 3-9 3-14-4-8-2-13 7-5 10-9 3-10 8-12 9 1 14-1 6-5 12-5z"
          fill="#5B4C84"
        />
        <circle cx="50" cy="50" r="33" fill="#4D3E75" />
        <circle cx="50" cy="50" r="33" fill="none" stroke="#CEB498" strokeWidth="1.2" />
      </svg>
      <Mark className="relative h-[46%] bg-gold" />
    </div>
  );
}

/** Small perforated stamp with the brandmark, used as an accent. */
export function MiniStamp({ className = "", hole = "#FCF8F3" }: { className?: string; hole?: string }) {
  return (
    <div className={`perforated paper-grain-light grid place-items-center bg-deep-purple p-2 ${className}`} style={{ ["--hole" as string]: hole, ["--r" as string]: "3px", ["--g" as string]: "9px" }} aria-hidden>
      <div className="grid h-full w-full place-items-center border border-gold/50">
        <Mark className="h-[58%] bg-gold" />
      </div>
    </div>
  );
}
