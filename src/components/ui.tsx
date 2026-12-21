import Mark from "@/components/Mark";

/*
 * Shared building blocks. The visual language matches Before the Journey:
 * leather covers with binder rings, lit paper, washi tape, foil and worn-ink lettering,
 * all in Brand Book V3 colours and type.
 */

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "light" | "outline-light" }) {
  const base =
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold tracking-[0.01em] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-purple disabled:cursor-not-allowed disabled:opacity-40";
  const styles = {
    primary: "bg-deep-purple text-ivory shadow-[0_12px_24px_-14px_rgba(52,34,94,0.95)] hover:bg-royal-purple active:bg-tinta",
    secondary: "border border-deep-purple/35 bg-paper/80 text-deep-purple hover:border-deep-purple/60",
    ghost: "min-h-11 text-deep-purple/85 underline-offset-4 hover:underline",
    light: "bg-paper text-tinta shadow-[0_12px_24px_-16px_rgba(20,10,44,0.9)] hover:bg-white focus-visible:outline-ivory",
    "outline-light": "border border-ivory/45 text-ivory hover:border-ivory/80 focus-visible:outline-ivory",
  }[variant];
  return (
    <button type="button" className={`${base} ${styles} ${className}`} {...props}>
      {children}
    </button>
  );
}

/** Brandmark + brand name in Marcellus (brand book), as in Before the Journey. */
export function BrandName({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Mark className={`h-8 ${onDark ? "bg-gold" : "bg-deep-purple"}`} label="Relax Baitullah" />
      <span className={`text-[13px] tracking-[0.16em] ${onDark ? "text-ivory" : "text-deep-purple"}`} style={{ fontFamily: "var(--font-marcellus), Georgia, serif" }}>
        RELAX BAITULLAH
      </span>
    </span>
  );
}

export function TopBar({ onBack, step, onDark = false }: { onBack?: () => void; step: number; onDark?: boolean }) {
  const tone = onDark ? "text-ivory/90 hover:text-ivory focus-visible:outline-ivory" : "text-deep-purple/85 hover:text-deep-purple focus-visible:outline-deep-purple";
  return (
    <div className="grid h-14 grid-cols-[1fr_auto_1fr] items-center">
      {onBack ? (
        <button type="button" onClick={onBack} className={`-ml-2 flex min-h-11 min-w-11 items-center gap-1 justify-self-start rounded-full px-2 text-[14px] focus-visible:outline-2 ${tone}`}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
            <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Kembali
        </button>
      ) : (
        <span />
      )}
      <Mark className={`h-8 ${onDark ? "bg-gold" : "bg-deep-purple"}`} label="Relax Baitullah" />
      <StepDots step={step} onDark={onDark} />
    </div>
  );
}

function StepDots({ step, onDark }: { step: number; onDark: boolean }) {
  const on = onDark ? "bg-gold" : "bg-deep-purple";
  const off = onDark ? "bg-ivory/30" : "bg-deep-purple/20";
  return (
    <div className="flex items-center justify-self-end gap-1.5" aria-label={`Langkah ${step} dari 5`} role="img">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`h-1.5 rounded-full transition-all ${i === step ? `w-4 ${on}` : `w-1.5 ${i < step ? on + " opacity-60" : off}`}`} />
      ))}
    </div>
  );
}

export function Heading({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <h1 className={`font-serif leading-[1.08] italic ${className}`}>{children}</h1>;
}

export function Tape({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`jr-tape absolute block ${className}`} />;
}

/** Binder rings down the left edge of a cover. */
export function Rings({ count, className = "" }: { count: number; className?: string }) {
  return (
    <div aria-hidden className={`absolute flex flex-col justify-around ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <svg key={i} width="46" height="24" viewBox="0 0 46 24" className="drop-shadow-[0_4px_3px_rgba(20,10,44,0.5)]">
          <defs>
            <linearGradient id="lt-metal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8A6A35" />
              <stop offset=".3" stopColor="#FFF6E6" />
              <stop offset=".6" stopColor="#CEB498" />
              <stop offset="1" stopColor="#7A5C30" />
            </linearGradient>
          </defs>
          <circle cx="38" cy="15" r="6.5" fill="#1B0F36" />
          <path d="M0 9 Q22 3 38 11 L38 16.5 Q22 9 0 15 Z" fill="url(#lt-metal)" />
        </svg>
      ))}
    </div>
  );
}

/** Leather cover background with the binder spine and rings. */
export function LeatherCover({ children, rings = true }: { children: React.ReactNode; rings?: boolean }) {
  return (
    <section className="jr-leather relative flex flex-1 flex-col overflow-hidden bg-[linear-gradient(135deg,#5B4C84,#4D3E75_45%,#34225E)] text-ivory">
      {rings && (
        <>
          <span aria-hidden className="absolute inset-y-0 left-0 w-7 bg-[linear-gradient(90deg,#22143F,#4D3E75_55%,#22143F)]" />
          <Rings count={3} className="top-[8%] left-3 h-[26%]" />
          <Rings count={3} className="bottom-[8%] left-3 h-[26%]" />
        </>
      )}
      {children}
    </section>
  );
}

/** Lit paper page with the editorial grid, for writing screens. */
export function PaperGround({ children }: { children: React.ReactNode }) {
  return <div className="jr-paper jr-grid flex flex-1 flex-col bg-ivory [--grid:rgba(77,62,117,0.07)]">{children}</div>;
}

export function Screen({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`screen-enter mx-auto flex w-full max-w-[640px] flex-1 flex-col px-6 ${className}`}>{children}</section>;
}

/** Punched binder holes down the left of a page. */
export function BinderHoles({ count = 6 }: { count?: number }) {
  return (
    <span aria-hidden className="absolute inset-y-6 left-3.5 flex flex-col justify-between">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="block h-3.5 w-3.5 rounded-full bg-[#DDD3DF] shadow-[inset_0_2px_3px_rgba(52,34,94,0.45)]" />
      ))}
    </span>
  );
}
