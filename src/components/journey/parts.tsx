import Mark from "@/components/Mark";

/** Shared pieces for Before the Journey. */

export function BrandName({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Mark className={`h-8 ${onDark ? "bg-gold" : "bg-deep-purple"}`} />
      <span className={`text-[13px] tracking-[0.16em] ${onDark ? "text-ivory" : "text-deep-purple"}`} style={{ fontFamily: "var(--font-marcellus), Georgia, serif" }}>
        RELAX BAITULLAH
      </span>
    </span>
  );
}

export function Bar({ onBack, onHistory, onDark = false }: { onBack?: () => void; onHistory?: () => void; onDark?: boolean }) {
  const tone = onDark ? "text-ivory/90 hover:text-ivory focus-visible:outline-ivory" : "text-deep-purple/85 hover:text-deep-purple focus-visible:outline-deep-purple";
  const link = `flex min-h-11 min-w-11 items-center gap-1 rounded-full px-2 text-[14px] focus-visible:outline-2 ${tone}`;
  return (
    <div className="grid h-14 grid-cols-[1fr_auto_1fr] items-center">
      {onBack ? (
        <button type="button" onClick={onBack} className={`-ml-2 justify-self-start ${link}`}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
            <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Kembali
        </button>
      ) : (
        <span />
      )}
      <Mark className={`h-8 ${onDark ? "bg-gold" : "bg-deep-purple"}`} label="Relax Baitullah" />
      {onHistory ? (
        <button type="button" onClick={onHistory} className={`-mr-2 justify-self-end ${link}`}>
          Jurnalku
        </button>
      ) : (
        <span />
      )}
    </div>
  );
}

export function Heading({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h1 data-heading tabIndex={-1} className={`font-serif leading-[1.08] italic ${className}`}>
      {children}
    </h1>
  );
}

export function Tape({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`jr-tape absolute block ${className}`} />;
}

/** Binder rings down the left edge of a cover or page. */
export function Rings({ count, className = "" }: { count: number; className?: string }) {
  return (
    <div aria-hidden className={`absolute flex flex-col justify-around ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <svg key={i} width="46" height="24" viewBox="0 0 46 24" className="drop-shadow-[0_4px_3px_rgba(20,10,44,0.5)]">
          <defs>
            <linearGradient id="jr-metal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8A6A35" />
              <stop offset=".3" stopColor="#FFF6E6" />
              <stop offset=".6" stopColor="#CEB498" />
              <stop offset="1" stopColor="#7A5C30" />
            </linearGradient>
          </defs>
          <circle cx="38" cy="15" r="6.5" fill="#1B0F36" />
          <path d="M0 9 Q22 3 38 11 L38 16.5 Q22 9 0 15 Z" fill="url(#jr-metal)" />
        </svg>
      ))}
    </div>
  );
}

export function StorageNote({ className = "" }: { className?: string }) {
  return (
    <p className={`text-[13px] leading-relaxed text-tinta/75 ${className}`}>
      Jurnalmu tersimpan di browser ini saja, tidak dikirim ke Relax. Kalau data browser dihapus, jurnalmu bisa ikut hilang.
    </p>
  );
}

export const formatDate = (ms: number) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(ms);
