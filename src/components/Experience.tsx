"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { canvasToBlob, renderCard, type CardFonts } from "@/lib/card";
import {
  DESCRIPTOR,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  MAX_LETTER_CHARS,
  MAX_SIGNATURE_CHARS,
  OPEN_DATE_LABEL,
  REFLECTION_PROMPTS,
  RETENTION_ENABLED,
  RETURN_URL,
  SHOW_TAGLINE,
  TAGLINE,
  type PromptId,
} from "@/lib/config";
import { downloadBlob, letterAsText, reminderIcs } from "@/lib/keep";

const STEPS = ["welcome", "reflection", "editor", "preview", "privacy", "card", "completion"] as const;
type Step = (typeof STEPS)[number];

/* ------------------------------------------------------------------ */
/* Shared building blocks                                              */
/* ------------------------------------------------------------------ */

function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  const base =
    "inline-flex min-h-12 w-full items-center justify-center rounded-full px-6 text-[15px] font-semibold tracking-[0.01em] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark disabled:cursor-not-allowed disabled:opacity-40";
  const styles = {
    primary: "bg-deep-purple text-ivory hover:bg-royal-purple active:bg-tinta",
    secondary: "border border-deep-purple/30 bg-white/60 text-deep-purple hover:border-deep-purple/60",
    ghost: "text-deep-purple/80 underline-offset-4 hover:underline min-h-11",
  }[variant];
  return (
    <button className={`${base} ${styles} ${className}`} {...props}>
      {children}
    </button>
  );
}

function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`font-sans text-[12px] font-bold uppercase tracking-[0.22em] text-gold-dark ${className}`}>
      {children}
    </p>
  );
}

function BrandLockup({ onDark = false }: { onDark?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <Image
        src={onDark ? "/brand/mark-gold.png" : "/brand/mark-purple.png"}
        alt="Relax Baitullah"
        width={600}
        height={596}
        priority
        className="h-12 w-auto"
      />
      <p
        className={`font-sans text-[12px] font-bold tracking-[0.3em] ${onDark ? "text-light-champagne" : "text-deep-purple"}`}
      >
        RELAX BAITULLAH
      </p>
    </div>
  );
}

function TopBar({ onBack, step }: { onBack?: () => void; step: number }) {
  return (
    <div className="flex h-14 items-center justify-between">
      {onBack ? (
        <button
          onClick={onBack}
          className="-ml-2 flex min-h-11 min-w-11 items-center gap-1 rounded-full px-2 text-sm text-deep-purple/80 hover:text-deep-purple focus-visible:outline-2 focus-visible:outline-gold-dark"
          aria-label="Kembali"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
            <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Kembali
        </button>
      ) : (
        <span />
      )}
      <Image src="/brand/mark-purple.png" alt="Relax Baitullah" width={600} height={596} className="h-7 w-auto" />
      <span className="w-[76px] text-right font-sans text-[12px] tabular-nums text-deep-purple/50" aria-label={`Langkah ${step} dari 5`}>
        {step} / 5
      </span>
    </div>
  );
}

function Screen({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`screen-enter mx-auto flex w-full max-w-[640px] flex-1 flex-col px-6 ${className}`}>{children}</section>;
}

/* ------------------------------------------------------------------ */
/* Experience                                                          */
/* ------------------------------------------------------------------ */

export default function Experience() {
  const [step, setStep] = useState<Step>("welcome");
  const [prompt, setPrompt] = useState<PromptId | null>(null);
  const [letter, setLetter] = useState("");
  const [signature, setSignature] = useState("");
  const [agreedCardOnly, setAgreedCardOnly] = useState(false);
  const started = useRef(false);

  // Keep the browser back button inside the experience instead of leaving the page.
  const go = useCallback((next: Step) => {
    setStep(next);
    if (typeof window !== "undefined") {
      window.history.pushState({ ...(window.history.state ?? {}), step: next }, "");
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, []);

  useEffect(() => {
    window.history.replaceState({ ...(window.history.state ?? {}), step: "welcome" }, "");
    const onPop = (e: PopStateEvent) => {
      const s = (e.state?.step as Step) ?? "welcome";
      if (STEPS.includes(s)) setStep(s);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const resetAll = () => {
    setLetter("");
    setPrompt(null);
    setSignature("");
    setAgreedCardOnly(false);
    started.current = false;
    go("welcome");
  };

  return (
    <main className="relative flex min-h-dvh flex-col overflow-x-hidden">
      {step === "welcome" && (
        <Welcome
          onStart={() => {
            if (!started.current) {
              track("start_letter");
              started.current = true;
            }
            go("reflection");
          }}
        />
      )}
      {step === "reflection" && (
        <Reflection
          selected={prompt}
          onSelect={(id) => {
            setPrompt(id);
            if (id) track("prompt_selected", { prompt: id });
          }}
          onBack={() => go("welcome")}
          onContinue={() => go("editor")}
          onSkip={() => {
            setPrompt(null);
            track("reflection_skipped");
            go("editor");
          }}
        />
      )}
      {step === "editor" && (
        <Editor
          prompt={prompt}
          letter={letter}
          setLetter={setLetter}
          onBack={() => go("reflection")}
          onPreview={() => {
            track("preview_opened");
            go("preview");
          }}
        />
      )}
      {step === "preview" && <Preview letter={letter} onEdit={() => go("editor")} onContinue={() => go("privacy")} onBack={() => go("editor")} />}
      {step === "privacy" && (
        <Privacy
          agreed={agreedCardOnly}
          setAgreed={setAgreedCardOnly}
          onBack={() => go("preview")}
          onCreate={() => {
            track("privacy_option_selected", { option: "card_only" });
            go("card");
          }}
        />
      )}
      {step === "card" && (
        <CardScreen
          letter={letter}
          signature={signature}
          setSignature={setSignature}
          onBack={() => go("privacy")}
          onDone={() => {
            track("campaign_completed");
            go("completion");
          }}
          onRestart={resetAll}
        />
      )}
      {step === "completion" && <Completion onRestart={resetAll} />}
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* 01 Welcome                                                          */
/* ------------------------------------------------------------------ */

function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <div className="relative flex flex-1 flex-col bg-warm-ivory">
      {/* Official brandmark as a quiet mihrab detail */}
      <Image
        src="/brand/mark-gold.png"
        alt=""
        aria-hidden
        width={600}
        height={596}
        className="pointer-events-none absolute -bottom-24 left-1/2 w-[560px] max-w-none -translate-x-1/2 opacity-[0.13] select-none"
      />
      <Screen className="relative justify-between pb-10 pt-12 text-center">
        <BrandLockup />
        <div className="my-10 flex flex-col items-center">
          <Eyebrow className="mb-5">A Letter to My Future Self</Eyebrow>
          <h1 className="font-serif text-[44px] leading-[1.05] italic text-deep-purple sm:text-[56px]">
            Some words are meant to be kept.
          </h1>
          <span className="my-7 block h-px w-14 bg-gold" aria-hidden />
          <p className="max-w-[30ch] text-[16px] leading-relaxed text-tinta/85">
            Sebelum tahun berganti, mungkin ada doa, harapan, atau niat yang ingin kamu jaga.
          </p>
          <p className="mt-3 max-w-[30ch] text-[16px] leading-relaxed text-tinta/85">Luangkan sedikit waktu untuk menuliskannya.</p>
        </div>
        <div className="flex flex-col items-center gap-5">
          <div className="text-center">
            <p className="font-serif text-[20px] italic text-deep-purple">A letter to your future self.</p>
            <p className="mt-1 text-[12px] font-bold uppercase tracking-[0.2em] text-gold-dark">{OPEN_DATE_LABEL}</p>
          </div>
          <Button onClick={onStart}>Write Your Letter</Button>
          <Link href="/privasi" className="inline-flex min-h-11 items-center text-[13px] text-deep-purple/60 underline underline-offset-4">
            Bagaimana suratmu diproses
          </Link>
        </div>
      </Screen>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 02 Reflection                                                       */
/* ------------------------------------------------------------------ */

function Reflection({
  selected,
  onSelect,
  onBack,
  onContinue,
  onSkip,
}: {
  selected: PromptId | null;
  onSelect: (id: PromptId | null) => void;
  onBack: () => void;
  onContinue: () => void;
  onSkip: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col bg-warm-ivory">
      <Screen className="pb-8">
        <TopBar onBack={onBack} step={1} />
        <div className="mt-6">
          <h2 className="font-serif text-[34px] leading-tight italic text-deep-purple sm:text-[40px]">Take a moment.</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-tinta/85">Apa yang ingin kamu ingat di masa depan?</p>
          <p className="mt-1 text-[14px] text-tinta/60">Pilih satu kalau membantu, atau lewati saja.</p>
        </div>
        <ul className="mt-7 flex flex-col gap-3" role="radiogroup" aria-label="Pertanyaan refleksi">
          {REFLECTION_PROMPTS.map((p, i) => {
            const active = selected === p.id;
            return (
              <li key={p.id}>
                <button
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelect(active ? null : p.id)}
                  className={`flex min-h-14 w-full items-start gap-4 rounded-2xl border px-5 py-4 text-left transition focus-visible:outline-2 focus-visible:outline-gold-dark ${
                    active
                      ? "border-deep-purple bg-deep-purple text-ivory shadow-[0_8px_24px_-12px_rgba(52,34,94,0.6)]"
                      : "border-deep-purple/12 bg-white/70 text-tinta hover:border-deep-purple/40"
                  }`}
                >
                  <span className={`mt-0.5 font-serif text-[18px] italic ${active ? "text-gold" : "text-gold-dark"}`}>{i + 1}.</span>
                  <span className="text-[15.5px] leading-snug">{p.text}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-auto flex flex-col gap-2 pt-8">
          <Button onClick={onContinue}>Continue</Button>
          <Button variant="ghost" onClick={onSkip}>
            Lewati, langsung menulis
          </Button>
        </div>
      </Screen>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 03 Letter editor                                                    */
/* ------------------------------------------------------------------ */

function Editor({
  prompt,
  letter,
  setLetter,
  onBack,
  onPreview,
}: {
  prompt: PromptId | null;
  letter: string;
  setLetter: (v: string) => void;
  onBack: () => void;
  onPreview: () => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const promptText = REFLECTION_PROMPTS.find((p) => p.id === prompt)?.text;
  const count = [...letter].length;
  const near = count > MAX_LETTER_CHARS * 0.9;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 240)}px`;
  }, [letter]);

  return (
    <div className="flex flex-1 flex-col bg-warm-ivory">
      <Screen className="pb-8">
        <TopBar onBack={onBack} step={2} />
        <div className="mt-4">
          <h2 className="font-serif text-[34px] leading-tight italic text-deep-purple sm:text-[40px]">Dear Future Me,</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-tinta/85">
            Tuliskan sesuatu yang ingin kamu ingat ketika membaca surat ini nanti.
          </p>
          <p className="mt-1 text-[14px] text-tinta/60">Tidak harus sempurna. Ambil waktumu.</p>
        </div>

        {promptText && (
          <p className="mt-5 border-l-2 border-gold pl-4 font-serif text-[17px] leading-snug italic text-deep-purple/85">{promptText}</p>
        )}

        <div className="paper mt-5 rounded-2xl border border-deep-purple/10 bg-ivory-kertas px-5 pt-5 pb-3 shadow-[0_10px_30px_-20px_rgba(52,34,94,0.45)]">
          <label htmlFor="letter" className="sr-only">
            Isi surat
          </label>
          <textarea
            id="letter"
            ref={ref}
            value={letter}
            onChange={(e) => setLetter([...e.target.value].slice(0, MAX_LETTER_CHARS).join(""))}
            maxLength={MAX_LETTER_CHARS}
            placeholder="I hope that..."
            autoComplete="off"
            autoCorrect="on"
            spellCheck
            data-private="true"
            className="block w-full resize-none bg-transparent text-[17px] leading-[1.75] text-tinta placeholder:font-serif placeholder:italic placeholder:text-deep-purple/35 focus:outline-none"
          />
          <div className="mt-2 flex items-center justify-between border-t border-deep-purple/10 pt-2 text-[12px]">
            <span className="text-tinta/50">Hanya tersimpan di perangkatmu</span>
            <span className={`tabular-nums ${near ? "font-semibold text-gold-dark" : "text-tinta/50"}`} aria-live="polite">
              {count.toLocaleString("id-ID")} / {MAX_LETTER_CHARS.toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        <div className="sticky bottom-0 mt-auto -mx-6 bg-gradient-to-t from-warm-ivory via-warm-ivory to-transparent px-6 pt-8 pb-[max(env(safe-area-inset-bottom),0px)]">
          <Button onClick={onPreview} disabled={!letter.trim()}>
            Preview My Letter
          </Button>
        </div>
      </Screen>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 04 Preview                                                          */
/* ------------------------------------------------------------------ */

function Preview({ letter, onEdit, onContinue, onBack }: { letter: string; onEdit: () => void; onContinue: () => void; onBack: () => void }) {
  return (
    <div className="flex flex-1 flex-col bg-warm-ivory">
      <Screen className="pb-8">
        <TopBar onBack={onBack} step={3} />
        <h2 className="mt-4 font-serif text-[30px] leading-tight italic text-deep-purple sm:text-[36px]">A little note to your future self.</h2>
        <article className="paper relative mt-6 overflow-hidden rounded-2xl border border-deep-purple/10 bg-ivory-kertas px-6 py-8 shadow-[0_14px_40px_-24px_rgba(52,34,94,0.5)]">
          <span className="absolute inset-x-0 top-0 h-1 bg-deep-purple" aria-hidden />
          <p className="font-serif text-[24px] italic text-deep-purple">Dear Future Me,</p>
          <div data-private="true" className="mt-5 text-[16.5px] leading-[1.8] break-words whitespace-pre-wrap text-tinta">
            {letter.trim()}
          </div>
          <p className="mt-8 text-right font-serif text-[18px] italic text-deep-purple">{OPEN_DATE_LABEL}</p>
        </article>
        <p className="mt-4 text-center text-[13px] text-tinta/60">Isi surat ini tidak akan muncul di kartu yang bisa kamu bagikan.</p>
        <div className="mt-auto flex flex-col gap-3 pt-8">
          <Button onClick={onContinue}>Continue</Button>
          <Button variant="secondary" onClick={onEdit}>
            Edit My Letter
          </Button>
        </div>
      </Screen>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 05 Privacy choice                                                   */
/* ------------------------------------------------------------------ */

function Privacy({
  agreed,
  setAgreed,
  onBack,
  onCreate,
}: {
  agreed: boolean;
  setAgreed: (v: boolean) => void;
  onBack: () => void;
  onCreate: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col bg-warm-ivory">
      <Screen className="pb-8">
        <TopBar onBack={onBack} step={4} />
        <h2 className="mt-4 font-serif text-[30px] leading-tight italic text-deep-purple sm:text-[36px]">How would you like to keep your letter?</h2>

        {/* Option A */}
        <div className="mt-6 rounded-2xl border-2 border-deep-purple bg-white/80 p-5">
          <Eyebrow>Option A</Eyebrow>
          <h3 className="mt-1 font-serif text-[22px] italic text-deep-purple">Create My Card</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-tinta/85">
            Terima kartu personal tanpa menyimpan isi surat setelah proses pembuatan selesai, sesuai kebijakan pemrosesan di bawah ini.
          </p>
          <ul className="mt-3 space-y-1.5 text-[14px] leading-snug text-tinta/75">
            <li className="flex gap-2"><Dot />Suratmu hanya diproses di perangkatmu. Tidak dikirim ke server kami.</li>
            <li className="flex gap-2"><Dot />Kartu tidak memuat isi suratmu.</li>
            <li className="flex gap-2"><Dot />Suratmu terhapus saat halaman ditutup atau dimulai ulang. Kalau ingin menyimpannya, unduh salinannya sendiri di langkah berikutnya.</li>
          </ul>
          <label className="mt-4 flex min-h-11 cursor-pointer items-start gap-3 rounded-xl bg-warm-ivory/70 p-3 text-[14px] leading-snug text-tinta">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-deep-purple"
            />
            <span>
              Aku paham cara suratku diproses.{" "}
              <Link href="/privasi" target="_blank" className="inline-block py-1 text-deep-purple underline underline-offset-2">
                Baca selengkapnya
              </Link>
            </span>
          </label>
          <Button className="mt-4" onClick={onCreate} disabled={!agreed}>
            Create My Card
          </Button>
        </div>

        {/* Option B — disabled until the retention system exists */}
        <div className="mt-4 rounded-2xl border border-dashed border-deep-purple/25 bg-white/40 p-5" aria-disabled={!RETENTION_ENABLED}>
          <div className="flex items-center justify-between gap-3">
            <Eyebrow className="text-tinta/50">Option B</Eyebrow>
            <span className="rounded-full bg-lavender-pita/40 px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-tinta/70 uppercase">Belum tersedia</span>
          </div>
          <h3 className="mt-1 font-serif text-[22px] italic text-deep-purple/50">Save Until 2028</h3>
          <p className="mt-2 text-[14px] leading-relaxed text-tinta/55">
            Simpan surat dan terima tautan untuk membukanya kembali pada 1 Januari 2028.
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-tinta/55">
            Pilihan ini kami buka setelah sistem penyimpanan yang aman, verifikasi email, dan mekanisme penghapusan selesai diuji.
          </p>
        </div>
      </Screen>
    </div>
  );
}

function Dot() {
  return <span className="mt-[7px] size-1.5 shrink-0 rotate-45 bg-gold" aria-hidden />;
}

/* ------------------------------------------------------------------ */
/* 06 Digital card                                                     */
/* ------------------------------------------------------------------ */

function readFonts(): CardFonts {
  const s = getComputedStyle(document.documentElement);
  return {
    serif: s.getPropertyValue("--font-newsreader").trim() || "serif",
    sans: s.getPropertyValue("--font-hanken").trim() || "sans-serif",
  };
}

function CardScreen({
  letter,
  signature,
  setSignature,
  onBack,
  onDone,
  onRestart,
}: {
  letter: string;
  signature: string;
  setSignature: (v: string) => void;
  onBack: () => void;
  onDone: () => void;
  onRestart: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("");
  const [error, setError] = useState(false);
  const firstRender = useRef(true);

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      try {
        await renderCard(canvas, readFonts(), signature);
        const b = await canvasToBlob(canvas);
        if (cancelled) return;
        setBlob(b);
        setPreviewUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return URL.createObjectURL(b);
        });
        setError(false);
        if (firstRender.current) {
          track("card_generated", { with_signature: signature.trim() ? "yes" : "no" });
          firstRender.current = false;
        }
      } catch {
        if (!cancelled) setError(true);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [signature]);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const download = () => {
    if (!blob) return;
    downloadBlob(blob, "a-letter-to-my-future-self.png");
    track("card_downloaded");
    setStatus("Kartu diunduh. Kalau tidak muncul, tekan lama gambar di atas lalu pilih Simpan.");
  };

  const share = async () => {
    if (!blob) return;
    const file = new File([blob], "a-letter-to-my-future-self.png", { type: "image/png" });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.share && nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({ files: [file], title: "A Letter to My Future Self" });
        track("card_shared", { method: "web_share" });
        setStatus("");
      } catch {
        /* user closed the share sheet */
      }
      return;
    }
    downloadBlob(blob, "a-letter-to-my-future-self.png");
    track("card_shared", { method: "fallback_download" });
    setStatus("Perangkatmu belum mendukung bagikan langsung. Kartu sudah diunduh, unggah dari galeri ke Story-mu.");
  };

  return (
    <div className="flex flex-1 flex-col bg-warm-ivory">
      <Screen className="pb-10">
        <TopBar onBack={onBack} step={5} />
        <h2 className="mt-2 text-center font-serif text-[30px] leading-tight italic text-deep-purple">Your card is ready.</h2>
        <p className="mt-2 text-center text-[14px] text-tinta/65">Kartu ini aman dibagikan. Isi suratmu tidak ada di dalamnya.</p>

        <div className="mx-auto mt-5 w-[min(72vw,300px)]">
          <div className="relative aspect-[9/16] overflow-hidden rounded-xl bg-deep-purple shadow-[0_24px_50px_-24px_rgba(52,34,94,0.8)]">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="Kartu A Letter to My Future Self dari Relax Baitullah" className="h-full w-full" />
            ) : (
              <div className="flex h-full items-center justify-center text-[13px] text-ivory/70">{error ? "Kartu gagal dibuat. Coba muat ulang." : "Menyiapkan kartu…"}</div>
            )}
          </div>
          <canvas ref={canvasRef} className="hidden" aria-hidden />
        </div>

        <label className="mt-6 block">
          <span className="text-[13px] font-semibold text-tinta/80">Inisial atau nama samaran (opsional)</span>
          <input
            value={signature}
            onChange={(e) => setSignature(e.target.value.slice(0, MAX_SIGNATURE_CHARS))}
            maxLength={MAX_SIGNATURE_CHARS}
            placeholder="Misalnya: A.R."
            autoComplete="off"
            data-private="true"
            className="mt-2 block min-h-12 w-full rounded-xl border border-deep-purple/15 bg-white px-4 text-[16px] text-tinta placeholder:text-tinta/35 focus:border-deep-purple focus:outline-none"
          />
          <span className="mt-1 block text-[12px] text-tinta/50">Akan tampil di kartu. Kosongkan kalau tidak ingin.</span>
        </label>

        <div className="mt-6 flex flex-col gap-3">
          <Button onClick={download} disabled={!blob}>
            Download My Card
          </Button>
          <Button variant="secondary" onClick={share} disabled={!blob}>
            Share My Card
          </Button>
        </div>
        <p className="mt-3 min-h-5 text-center text-[13px] text-tinta/70" role="status">
          {status}
        </p>

        <details className="mt-4 rounded-2xl border border-deep-purple/12 bg-white/60 p-4 text-[14px] text-tinta/80">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-deep-purple">Simpan suratmu sendiri (opsional)</summary>
          <p className="mt-2 leading-relaxed">
            Kami tidak menyimpan suratmu. Kalau ingin membacanya lagi pada {OPEN_DATE_LABEL}, simpan salinannya di perangkatmu.
          </p>
          <div className="mt-3 flex flex-col gap-2">
            <Button variant="secondary" onClick={() => downloadBlob(new Blob([letterAsText(letter)], { type: "text/plain;charset=utf-8" }), "surat-untuk-diriku-2028.txt")}>
              Unduh suratku (.txt)
            </Button>
            <Button variant="secondary" onClick={() => downloadBlob(reminderIcs(), "buka-suratku-2028.ics")}>
              Pasang pengingat 1 Januari 2028
            </Button>
          </div>
          <p className="mt-2 text-[12px] text-tinta/50">Pengingat kalender tidak memuat isi suratmu.</p>
        </details>

        <div className="mt-8 flex flex-col gap-2">
          <Button onClick={onDone}>Selesai</Button>
          <Button variant="ghost" onClick={onRestart}>
            Start Again
          </Button>
        </div>
      </Screen>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 07 Completion                                                       */
/* ------------------------------------------------------------------ */

function Completion({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden bg-deep-purple text-ivory">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_30%,rgba(103,82,160,0.55),transparent)]" aria-hidden />
      <Image
        src="/brand/mark-white.png"
        alt=""
        aria-hidden
        width={600}
        height={596}
        className="pointer-events-none absolute -bottom-28 left-1/2 w-[580px] max-w-none -translate-x-1/2 opacity-[0.05] select-none"
      />
      <Screen className="relative justify-between pt-14 pb-10 text-center">
        <BrandLockup onDark />
        <div className="my-10 flex flex-col items-center">
          <h2 className="font-serif text-[36px] leading-[1.12] italic text-white sm:text-[44px]">Thank you for taking a moment for yourself.</h2>
          <span className="my-7 block h-px w-14 bg-gold" aria-hidden />
          <p className="max-w-[32ch] text-[16px] leading-relaxed text-ivory/85">
            Semoga Allah membimbing setiap langkah kita menuju kebaikan dan meneguhkan kita di atasnya.
          </p>
          <p className="mt-6 font-serif text-[18px] italic text-light-champagne">With care,</p>
          <p className="font-serif text-[18px] italic text-light-champagne">Relax Baitullah.</p>
        </div>
        <div className="flex flex-col items-center gap-4">
          <div>
            <p className="font-serif text-[17px] italic text-gold">{DESCRIPTOR}</p>
            {SHOW_TAGLINE && <p className="mt-1 text-[13px] tracking-[0.04em] text-ivory/70">{TAGLINE}</p>}
          </div>
          <a
            href={RETURN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-light-champagne px-6 text-[15px] font-semibold text-tinta transition hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-champagne"
          >
            Return to Relax Baitullah
          </a>
          {RETURN_URL !== INSTAGRAM_URL && (
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="min-h-11 text-[14px] text-ivory/75 underline underline-offset-4">
              Follow {INSTAGRAM_HANDLE}
            </a>
          )}
          <button onClick={onRestart} className="min-h-11 text-[14px] text-ivory/70 underline underline-offset-4">
            Tulis surat baru
          </button>
        </div>
      </Screen>
    </div>
  );
}
