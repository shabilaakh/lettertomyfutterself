"use client";

import { googleUrl, icsPath } from "@/lib/ics";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CardKind } from "@/lib/card";
import { CHANNELS, INSTAGRAM_URL } from "@/lib/config";
import { QUESTIONS, type QuestionId, type Scored } from "@/lib/engine";
import { DICTS, cleanName, fill, type Dict, type Lang } from "@/lib/i18n";
import { TEMPLATES, type Template } from "@/lib/session";
import { cleanEmail, cleanPhone, type Lead, type LeadResult } from "@/lib/lead";
import { ABar, AButton, AHeading, AScreen, Folder, Glass, GoldArrow, InkPostmark, JourneyMap, Logos } from "./archive/parts";

/** Back button, with the journey map on the screens that are part of the road. */
function Bar({ t, onBack, at, arrived }: { t: Dict; onBack?: () => void; at?: number; arrived?: boolean }) {
  const q = at ? QUESTIONS[at - 1] : undefined;
  const label = arrived ? t.common.arrived : q ? `${t.common.stops[q.stage]}. ${fill(t.common.step, { n: at!, total: QUESTIONS.length })}` : t.landing.start;
  return (
    <>
      <ABar onBack={onBack} back={t.common.back} />
      {(at !== undefined || arrived) && <JourneyMap at={at ?? 0} arrived={arrived} label={label} className="mt-5" />}
    </>
  );
}

function Status({ children }: { children: string }) {
  return (
    <p className="min-h-5 text-center text-[13px] leading-relaxed text-ivory/85" role="status">
      {children}
    </p>
  );
}

export function Landing({ t, lang, onLang, hasSession, notice, onStart, onResume, onFresh }: {
  t: Dict; lang: Lang; onLang: (l: Lang) => void; hasSession: boolean; notice: string; onStart: () => void; onResume: () => void; onFresh: () => void;
}) {
  return (
    <AScreen className="pb-8">
      <Logos />
      <AHeading stack lead={t.landing.lead} rest={t.landing.rest} className="mt-14 text-[clamp(34px,9.6vw,46px)]" />
      <p className="mt-3 font-serif text-[18px] leading-snug text-light-champagne italic">{t.landing.sub}</p>

      <Folder className="mt-10" label="[ 01 ]" meta={t.landing.file}>
        <fieldset className="mt-6 max-w-[210px] sm:max-w-[250px]">
          <legend className="text-[14px] text-tinta/85">{t.landing.choose}</legend>
          <div className="mt-3 flex flex-col gap-2">
            {(["id", "en"] as const).map((l) => (
              <label key={l} lang={l} className="flex min-h-12 cursor-pointer items-center justify-between rounded-xl border border-tinta/25 px-4 text-[14px] font-semibold transition has-checked:border-tinta has-checked:bg-tinta has-checked:text-ivory has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-tinta">
                <input type="radio" name="lang" className="sr-only" checked={lang === l} onChange={() => onLang(l)} />
                {DICTS[l].meta.name}
                {lang === l && <Check />}
              </label>
            ))}
          </div>
        </fieldset>
        <div aria-hidden className="h-24 sm:h-2" />
        <InkPostmark className="right-6 bottom-4 rotate-[-12deg] opacity-90" />
      </Folder>

      <div className="mt-auto flex flex-col gap-3 pt-10 sm:mt-0">
        {hasSession ? (
          <>
            <p className="text-[14px] text-ivory/80">{t.landing.resumeNote}</p>
            <GoldArrow label={t.landing.resume} onClick={onResume} />
            <AButton variant="glass" onClick={onFresh}>
              {t.landing.fresh}
            </AButton>
          </>
        ) : (
          <GoldArrow label={t.landing.start} onClick={onStart} />
        )}
        <Status>{notice}</Status>
      </div>
    </AScreen>
  );
}

function Check() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden className="shrink-0 text-gold">
      <path d="m3.5 9.5 3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Opening({ t, onBack, onNext }: { t: Dict; onBack: () => void; onNext: () => void }) {
  const c = t.opening;
  return (
    <AScreen className="pb-8">
      <Bar t={t} onBack={onBack} at={0} />
      <AHeading stack lead={c.lead} rest={c.rest} className="mt-10 text-[clamp(30px,8.4vw,38px)]" />
      <p className="mt-4 font-serif text-[18px] leading-snug text-light-champagne italic">{c.intro}</p>
      <Folder className="mt-8" label="[ 02 ]" meta={t.landing.file} clip={false}>
        <div className="mt-5 space-y-3 text-[15px] leading-relaxed text-tinta/90">
          {c.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </Folder>
      <p className="mt-6 text-[13px] leading-relaxed text-ivory/80">{t.privacyNotice}</p>
      <div className="mt-auto sm:mt-0 pt-8">
        <GoldArrow label={c.cta} onClick={onNext} />
      </div>
    </AScreen>
  );
}

/** The name goes into the letter, cards and reminder, so it is asked before the first question. */
export function Name({ t, name, onBack, onNext }: { t: Dict; name: string; onBack: () => void; onNext: (name: string) => void }) {
  const c = t.name;
  const [value, setValue] = useState(name);
  const [tried, setTried] = useState(false);
  const error = tried && !cleanName(value) ? c.error : "";
  const submit = () => {
    setTried(true);
    if (cleanName(value)) onNext(cleanName(value));
    else document.getElementById("name")?.focus();
  };
  return (
    <AScreen className="pb-8">
      <Bar t={t} onBack={onBack} at={0} />
      <AHeading stack lead={c.lead} rest={c.rest} className="mt-10 text-[clamp(30px,8.4vw,38px)]" />
      <p className="mt-4 font-serif text-[18px] leading-snug text-light-champagne italic">{c.intro}</p>
      <form
        noValidate
        className="mt-9 flex flex-1 flex-col"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Folder label="[ 02 ]" meta={t.landing.file} clip={false}>
          <div className="mt-6">
            <Field id="name" label={c.label} hint={c.placeholder} type="text" autoComplete="given-name" max={30} value={value} onChange={setValue} error={error} />
            <p className="mt-3 text-[13px] leading-relaxed text-tinta/80">{c.note}</p>
          </div>
        </Folder>
        <div className="mt-auto sm:mt-0 pt-9">
          <GoldArrow label={c.cta} onClick={submit} />
        </div>
      </form>
    </AScreen>
  );
}

export function Question({ t, index, value, chosen, saved, onChange, onBack, onNext }: {
  t: Dict; index: number; value: string; chosen: string[]; saved: boolean; onChange: (v: string | string[]) => void; onBack: () => void; onNext: () => void;
}) {
  const q = QUESTIONS[index];
  const stage = t.stages[q.stage];
  const copy = t.questions[q.id] as { text: string; placeholder?: string; options?: Record<string, { label: string }> };
  const [missing, setMissing] = useState(false);
  const showMissing = missing && !chosen.length;
  const max = q.pick ?? 1;
  const full = max > 1 && chosen.length >= max;
  const toggle = (id: string) => onChange(max === 1 ? id : chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id].slice(0, max));
  const next = () => (q.kind === "choice" && !chosen.length ? setMissing(true) : onNext());
  return (
    <AScreen className="pb-8">
      <Bar t={t} onBack={onBack} at={index + 1} />
      <p className="mt-7 text-[11px] font-semibold tracking-[0.14em] text-ivory/70 uppercase">{fill(t.common.stage, { stop: t.common.stops[q.stage] })}</p>
      <AHeading lead={stage.lead} rest={stage.rest} className="mt-2 text-[clamp(27px,7.6vw,32px)]" />
      <p className="mt-1.5 text-[14px] text-ivory/70">{stage.desc}</p>

      {q.kind === "choice" ? (
        <fieldset className="mt-8" aria-describedby={[max > 1 && "pick", showMissing && "missing"].filter(Boolean).join(" ") || undefined}>
          <legend className="font-serif text-[19px] leading-snug text-ivory">{copy.text}</legend>
          {max > 1 && (
            <p id="pick" className="mt-2 text-[13px] text-ivory/75">
              {fill(t.common.pick, { n: max })}
            </p>
          )}
          <div className="mt-5 flex flex-col gap-2.5">
            {Object.entries(copy.options!).map(([id, o], i) => {
              const active = chosen.includes(id);
              const off = full && !active;
              return (
                <label
                  key={id}
                  className={`flex min-h-13 items-center gap-4 rounded-2xl px-5 py-3 transition ${off ? "cursor-not-allowed opacity-45" : "cursor-pointer"} has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ivory ${
                    active ? "border border-gold/70 bg-[#120A26] text-ivory shadow-[0_18px_30px_-18px_rgba(0,0,0,0.95)]" : "ar-glass text-ivory/90"
                  } ${active || off ? "" : "hover:bg-white/10"}`}
                >
                  <input type={max > 1 ? "checkbox" : "radio"} name={q.id} className="sr-only" checked={active} disabled={off} onChange={() => toggle(id)} />
                  <span aria-hidden className={`text-[12px] font-semibold tabular-nums ${active ? "text-gold" : "text-ivory/65"}`}>0{i + 1}</span>
                  <span className="flex-1 text-[14.5px] leading-snug">{o.label}</span>
                  {active && <Check />}
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : (
        <div className="mt-8">
          <label htmlFor={q.id} className="block font-serif text-[19px] leading-snug text-ivory">
            {copy.text}
          </label>
          <Folder className="mt-6" label={`[ ${String(index + 1).padStart(2, "0")} ]`} meta={t.common.optional} clip={false}>
            <div className="ar-sheet mt-4 rounded-[6px] px-5 pt-5 pb-4">
              <Ruled id={q.id} value={value} onChange={onChange} max={q.max} placeholder={copy.placeholder} min={index === 2 ? 102 : 204} />
              <p className="mt-2 text-right text-[12px] font-semibold tracking-[0.06em] text-tinta/70 tabular-nums">
                {value.length} / {q.max}
              </p>
            </div>
          </Folder>
        </div>
      )}

      <div className="sticky bottom-0 -mx-8 mt-auto bg-gradient-to-t from-[#1B0F36] via-[#1B0F36] to-transparent px-8 pt-9 pb-3">
        {showMissing && (
          <p id="missing" role="alert" className="mb-3 rounded-2xl border border-gold/50 bg-[#120A26] px-4 py-3 text-[14px] leading-snug text-light-champagne">
            {max > 1 ? t.common.requiredMany : t.common.required}
          </p>
        )}
        <div className="grid grid-cols-[1fr_1.6fr] gap-2">
          <AButton variant="glass" className="px-2" onClick={onBack}>
            {t.common.back}
          </AButton>
          <AButton onClick={next}>{t.common.next}</AButton>
        </div>
        <p className="mt-2.5 text-center text-[12px] text-ivory/70">{saved ? t.common.saved : t.status.noStorage}</p>
      </div>
    </AScreen>
  );
}

/** Lined writing area that grows with the text. */
function Ruled({ id, value, onChange, max, placeholder, min }: { id: string; value: string; onChange: (v: string) => void; max?: number; placeholder?: string; min: number }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const y = window.scrollY;
      el.style.height = "auto";
      el.style.height = `${Math.max(el.scrollHeight, min)}px`;
      window.scrollTo(0, y);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [value, min]);
  return (
    <textarea
      id={id}
      ref={ref}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      maxLength={max}
      placeholder={placeholder}
      autoComplete="off"
      className="ar-ruled block w-full resize-none overflow-hidden bg-transparent text-[16px] text-tinta placeholder:text-tinta/60 focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-royal-purple/60"
    />
  );
}

export function Processing({ t, onDone }: { t: Dict; onDone: () => void }) {
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);
  useEffect(() => {
    const timer = setTimeout(() => done.current(), 1400);
    return () => clearTimeout(timer);
  }, []);
  return (
    <AScreen className="justify-center pb-24">
      <JourneyMap at={12} arrived label={t.common.arrived} />
      <AHeading lead={t.processing.lead} rest={t.processing.rest} className="mt-7 text-[32px]" />
      <p className="mt-3 text-[15px] leading-relaxed text-ivory/85" role="status">
        {t.processing.body}
      </p>
    </AScreen>
  );
}

export function Result({ t, themes, onBack, onNext }: { t: Dict; themes: Scored[]; onBack: () => void; onNext: () => void }) {
  const c = t.result;
  const [main, ...also] = themes;
  const answer = (question: QuestionId, id: string) => (t.questions[question] as { options: Record<string, { label: string }> }).options[id].label;
  return (
    <AScreen className="pb-8">
      <Bar t={t} onBack={onBack} arrived />
      <AHeading lead={c.lead} rest={c.rest} className="mt-10 text-[clamp(30px,8.4vw,38px)]" />
      <p className="mt-3 text-[15px] leading-relaxed text-ivory/85">{c.intro}</p>

      <Folder className="mt-8" label="[ 01 ]" meta={c.main} clip={false}>
        <h2 className="mt-5 text-[24px] leading-[1.15] font-semibold tracking-[-0.02em]">{t.themes[main.id].title}</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-tinta/90">{t.themes[main.id].body}</p>
        <p className="mt-5 text-[13px] font-semibold text-tinta/80">{c.from}</p>
        <ul className="mt-1.5 space-y-1 font-serif text-[15px] leading-snug text-deep-purple italic">
          {main.from.slice(0, 3).map((f) => (
            <li key={f.question + f.answer}>{answer(f.question, f.answer)}</li>
          ))}
        </ul>
      </Folder>

      {also.length > 0 && (
        <Glass className="mt-5 p-7">
          <p className="text-[13px] font-semibold text-ivory/75">{c.also}</p>
          <div className="mt-3 space-y-5">
            {also.map((s) => (
              <div key={s.id}>
                <h2 className="text-[17px] leading-snug font-semibold">{t.themes[s.id].title}</h2>
                <p className="mt-1 text-[14px] leading-relaxed text-ivory/85">{t.themes[s.id].body}</p>
              </div>
            ))}
          </div>
        </Glass>
      )}

      <section className="mt-10">
        <h2 className="text-[19px] font-semibold tracking-[-0.01em]">{c.stepTitle}</h2>
        <p className="mt-2 font-serif text-[18px] leading-snug text-light-champagne italic">{t.themes[main.id].action}</p>
      </section>
      <p className="mt-8 text-[13px] leading-relaxed text-ivory/75">{c.note}</p>
      <p className="mt-3 text-[13px] leading-relaxed text-ivory/75">{c.care}</p>
      <div className="mt-auto sm:mt-0 pt-8">
        <GoldArrow label={c.cta} onClick={onNext} />
      </div>
    </AScreen>
  );
}

function Sheet({ t, children }: { t: Dict; children: React.ReactNode }) {
  return (
    <article className="ar-sheet relative mt-5 rounded-[6px] px-6 pt-6 pb-7">
      <div className="space-y-4 text-[15px] leading-[1.75] break-words whitespace-pre-wrap text-tinta">{children}</div>
      <p className="mt-7 text-right text-[11.5px] font-semibold text-tinta/75">{t.letter.date}</p>
    </article>
  );
}

const paragraphs = (letter: string) => letter.trim().split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>);

/** The participant's own opening paragraphs; the rest is not on the page until the contact step is done. */
export function Teaser({ t, letter, onBack, onUnlock }: { t: Dict; letter: string; onBack: () => void; onUnlock: () => void }) {
  const c = t.letter;
  const cut = letter.trim().split(/\n{2,}/).slice(0, 4).join("\n\n");
  return (
    <AScreen className="pb-8">
      <Bar t={t} onBack={onBack} />
      <AHeading lead={c.lead} rest={c.rest} className="mt-10 text-[clamp(28px,7.8vw,34px)]" />
      <p className="mt-3 text-[15px] leading-relaxed text-ivory/85">{c.teaserIntro}</p>
      <Folder className="mt-8" label="[ 02 ]" meta={c.file} clip={false}>
        <div className="ar-sheet relative mt-5 overflow-hidden rounded-[6px] px-6 pt-6">
          <div className="space-y-4 text-[15px] leading-[1.75] break-words whitespace-pre-wrap text-tinta [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]">{paragraphs(cut)}</div>
          <p className="py-5 text-center text-[13px] font-semibold text-tinta/80">{c.more}</p>
        </div>
      </Folder>
      <div className="mt-auto sm:mt-0 pt-9">
        <GoldArrow label={c.unlock} onClick={onUnlock} />
      </div>
    </AScreen>
  );
}

/** Email, phone number and Instagram step. Following cannot be checked by a website, so it is self-declared. */
export function Unlock({ t, lang, name, onBack, onSend }: { t: Dict; lang: Lang; name: string; onBack: () => void; onSend: (lead: Lead) => Promise<LeadResult> }) {
  const c = t.unlock;
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [followed, setFollowed] = useState(false);
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const errors = {
    email: tried && !cleanEmail(email) ? c.errEmail : "",
    phone: tried && !cleanPhone(phone) ? c.errPhone : "",
    followed: tried && !followed ? c.errFollow : "",
    consent: tried && !consent ? c.errConsent : "",
  };
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const lead = { email: cleanEmail(email), phone: cleanPhone(phone) };
    setTried(true);
    setFailed(false);
    if (!lead.email || !lead.phone || !followed || !consent) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setBusy(true);
    const result = await onSend({ name, email: lead.email, phone: lead.phone, marketing, lang });
    setBusy(false);
    setFailed(result !== "ok");
  };
  return (
    <AScreen className="pb-8">
      <Bar t={t} onBack={onBack} />
      <AHeading lead={c.lead} rest={c.rest} className="mt-10 text-[clamp(28px,7.8vw,34px)]" />
      <p className="mt-3 text-[15px] leading-relaxed text-ivory/85">{c.intro}</p>
      <form noValidate onSubmit={submit} className="mt-8 flex flex-1 flex-col">
        <Folder label="[ 03 ]" meta={t.landing.lead + " " + t.landing.rest} clip={false}>
          <div className="mt-6 space-y-5">
            <Field id="email" label={c.email} hint={c.emailHint} type="email" autoComplete="email" value={email} onChange={setEmail} error={errors.email} />
            <Field id="phone" label={c.phone} hint={c.phoneHint} type="tel" autoComplete="tel" value={phone} onChange={setPhone} error={errors.phone} />
            <div className="border-t border-tinta/15 pt-5">
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-center gap-2.5 rounded-2xl bg-tinta px-5 text-[14px] font-semibold text-ivory hover:bg-deep-purple focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                  <rect x="2" y="2" width="14" height="14" rx="4" />
                  <circle cx="9" cy="9" r="3.2" />
                  <circle cx="13" cy="5" r=".6" fill="currentColor" />
                </svg>
                {c.follow}
              </a>
              <p className="mt-2 text-[12.5px] leading-relaxed text-tinta/80">{c.followNote}</p>
              <Tick id="followed" label={c.followed} checked={followed} onChange={setFollowed} error={errors.followed} />
            </div>
            <div className="border-t border-tinta/15 pt-2">
              <Tick id="consent" label={c.consent} checked={consent} onChange={setConsent} error={errors.consent} />
              <Tick id="marketing" label={c.marketing} checked={marketing} onChange={setMarketing} />
            </div>
          </div>
        </Folder>
        <p className="mt-5 text-[13px] leading-relaxed text-ivory/80">{c.note}</p>
        <div className="mt-auto sm:mt-0 pt-8">
          {failed && (
            <p role="alert" className="mb-3 rounded-2xl border border-gold/50 bg-[#120A26] px-4 py-3 text-[13.5px] leading-snug text-light-champagne">
              {c.errSend}
            </p>
          )}
          <AButton type="submit" disabled={busy}>
            {busy ? c.sending : c.submit}
          </AButton>
        </div>
      </form>
    </AScreen>
  );
}

function Problem({ id, children }: { id: string; children: string }) {
  return children ? (
    <p id={id} className="mt-1.5 text-[13px] leading-snug font-semibold text-[#8C1D40]">
      {children}
    </p>
  ) : null;
}

function Field({ id, label, hint, type, autoComplete, value, onChange, error, max = 254 }: {
  id: string; label: string; hint: string; type: string; autoComplete: string; value: string; onChange: (v: string) => void; error: string; max?: number;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-[13.5px] font-semibold text-tinta">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        maxLength={max}
        placeholder={hint}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="ar-sheet mt-1.5 block min-h-12 w-full rounded-xl border border-tinta/25 px-4 text-[16px] text-tinta placeholder:text-tinta/60 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-royal-purple aria-invalid:border-[#8C1D40]"
      />
      <Problem id={`${id}-error`}>{error}</Problem>
    </div>
  );
}

function Tick({ id, label, checked, onChange, error = "" }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void; error?: string }) {
  return (
    <div>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5 text-[13.5px] leading-snug text-tinta">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-px h-5 w-5 shrink-0 accent-[#34225E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-purple"
        />
        <span>{label}</span>
      </label>
      <Problem id={`${id}-error`}>{error}</Problem>
    </div>
  );
}

/** Full letter, its download, and the reminder. */
export function Letter({ t, letter, stale, status, notice, onBack, onEdit, onReset, onDownload, lang, onNext }: {
  t: Dict; lang: Lang; letter: string; stale: boolean; status: string; notice?: string; onBack: () => void; onEdit: () => void; onReset: () => void; onDownload: () => void; onNext: () => void;
}) {
  const c = t.letter;
  const empty = !letter.trim();
  return (
    <AScreen className="pb-8">
      <Bar t={t} onBack={onBack} />
      <AHeading lead={c.lead} rest={c.rest} className="mt-10 text-[clamp(28px,7.8vw,34px)]" />
      <p className="mt-3 text-[15px] leading-relaxed text-ivory/85">{c.intro}</p>
      {notice && <p className="mt-4 rounded-2xl border border-gold/50 bg-[#120A26] px-4 py-3 text-[13px] leading-snug text-light-champagne">{notice}</p>}
      <Folder className="mt-8" label="[ 02 ]" meta={c.file} clip={false}>
        <Sheet t={t}>{empty ? <p className="text-tinta/75">{c.empty}</p> : paragraphs(letter)}</Sheet>
      </Folder>
      {stale && <Stale t={t} onReset={onReset} />}
      <div className="mt-6 grid grid-cols-2 gap-2.5">
        <AButton variant="glass" className="px-2" onClick={onEdit}>
          {c.edit}
        </AButton>
        <AButton className="px-2" onClick={onDownload} disabled={empty}>
          {c.download}
        </AButton>
      </div>
      <div className="mt-4">
        <Status>{status}</Status>
      </div>
      <Reminder t={t} lang={lang} className="mt-4" />
      <div className="mt-auto sm:mt-0 pt-6">
        <GoldArrow label={c.next} onClick={onNext} />
      </div>
    </AScreen>
  );
}

/** Both links open the calendar with the event filled in. A website cannot save it without that last tap. */
function Reminder({ t, lang, className = "" }: { t: Dict; lang: Lang; className?: string }) {
  const c = t.downloads;
  const link = "ar-glass flex min-h-13 items-center justify-center rounded-2xl px-4 text-center text-[15px] font-semibold text-ivory transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory";
  return (
    <Glass className={`p-7 ${className}`}>
      <h2 className="text-[19px] font-semibold tracking-[-0.01em]">{c.remindTitle}</h2>
      <p className="mt-1.5 mb-5 text-[14px] leading-relaxed text-ivory/85">{c.remindBody}</p>
      <div className="grid gap-2.5">
        <a href={googleUrl(lang)} target="_blank" rel="noopener noreferrer" className={link}>
          {c.google}
        </a>
        <a href={icsPath(lang)} className={link}>
          {c.other}
        </a>
      </div>
      <p className="mt-4 text-[13px] leading-relaxed text-ivory/80">{c.remindNote}</p>
    </Glass>
  );
}

function Stale({ t, onReset }: { t: Dict; onReset: () => void }) {
  return (
    <Glass className="mt-5 px-5 pt-4 pb-1.5">
      <p className="text-[14px] leading-relaxed text-ivory/90">{t.letter.stale}</p>
      <button type="button" onClick={onReset} className="min-h-11 text-[14px] font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory">
        {t.letter.reset}
      </button>
    </Glass>
  );
}

export function EditLetter({ t, letter, edited, saved, onChange, onReset, onBack, onDone }: {
  t: Dict; letter: string; edited: boolean; saved: boolean; onChange: (v: string) => void; onReset: () => void; onBack: () => void; onDone: () => void;
}) {
  const c = t.letter;
  return (
    <AScreen className="pb-0">
      <Bar t={t} onBack={onBack} />
      <AHeading lead={c.editLead} rest={c.editRest} className="mt-10 text-[clamp(28px,7.8vw,34px)]" />
      <p className="mt-3 text-[15px] leading-relaxed text-ivory/85">{c.editIntro}</p>
      <Folder className="mt-7" label="[ 02 ]" meta={c.label} clip={false}>
        <div className="ar-sheet mt-4 rounded-[6px] px-5 pt-5 pb-6">
          <label htmlFor="letter" className="sr-only">
            {c.label}
          </label>
          <Ruled id="letter" value={letter} onChange={onChange} min={306} />
        </div>
      </Folder>
      {edited && (
        <button type="button" onClick={onReset} className="mt-3 min-h-11 self-start text-[14px] text-ivory/85 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory">
          {c.reset}
        </button>
      )}
      <div className="sticky bottom-0 -mx-8 mt-auto bg-gradient-to-t from-[#1B0F36] via-[#1B0F36] to-transparent px-8 pt-8 pb-3">
        <AButton onClick={onDone}>{c.done}</AButton>
        <p className="mt-2.5 text-center text-[12px] text-ivory/70">{saved ? t.common.saved : t.status.noStorage}</p>
      </div>
    </AScreen>
  );
}

/** Small live preview of one design, showing the participant's own card. */
function Thumb({ kind, template, version, load }: { kind: CardKind; template: Template; version: string; load: (k: CardKind, d: Template) => Promise<Blob> }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    let live = true;
    let made = "";
    load(kind, template).then(
      (b) => {
        if (live) setUrl((made = URL.createObjectURL(b)));
      },
      () => undefined,
    );
    return () => {
      live = false;
      if (made) URL.revokeObjectURL(made);
    };
    // `version` covers the content; `load` reads the same values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, template, version]);
  return (
    <span className="block aspect-[9/16] w-full overflow-hidden rounded-[10px] bg-[#120A26]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && <img src={url} alt="" className="h-full w-full" />}
    </span>
  );
}

export function Card({ t, kind, onKind, template, onTemplate, version, showName, onShowName, chosen, line, onLine, load, status, onDownload, onShare, onCopy, onBack, onNext }: {
  t: Dict; kind: CardKind; onKind: (k: CardKind) => void; template: Template; onTemplate: (d: Template) => void; load: (k: CardKind, d?: Template) => Promise<Blob>; status: string;
  /** Changes whenever the picture must be drawn again. */
  version: string; showName: boolean; onShowName: (v: boolean) => void; chosen: string[]; line?: string; onLine: (id: string) => void;
  onDownload: (k: CardKind) => void; onShare: () => void; onCopy: () => void; onBack: () => void; onNext: () => void;
}) {
  const c = t.card;
  const lines = t.questions.stage3_q1.options as Record<string, { label: string }>;
  const [attempt, setAttempt] = useState(0);
  const key = `${kind}:${template}:${version}:${attempt}`;
  const [shown, setShown] = useState<{ key: string; url: string | null }>({ key: "", url: null });
  useEffect(() => {
    let live = true;
    let url = "";
    load(kind).then(
      (blob) => {
        if (!live) return;
        url = URL.createObjectURL(blob);
        setShown({ key, url });
      },
      () => live && setShown({ key, url: null }),
    );
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
    // `key` covers kind, design, content and retries; `load` reads the same values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const ready = shown.key === key && shown.url;
  const failed = shown.key === key && !shown.url;
  return (
    <AScreen className="pb-8">
      <Bar t={t} onBack={onBack} />
      <AHeading lead={c.lead} rest={c.rest} className="mt-9 text-center text-[clamp(26px,7.2vw,32px)]" />
      <div className="ar-glass mt-6 grid grid-cols-2 gap-1 rounded-2xl p-1">
        {(["share", "personal"] as const).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={kind === k}
            onClick={() => onKind(k)}
            className={`min-h-12 rounded-xl px-2 text-[14px] leading-tight font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory ${kind === k ? "bg-ivory text-tinta" : "text-ivory/85 hover:bg-white/10"}`}
          >
            {c.tabs[k]}
          </button>
        ))}
      </div>
      <p className="mx-auto mt-4 max-w-[40ch] text-center text-[14px] leading-relaxed text-ivory/85">{c.sub[kind]}</p>
      <Glass className="mx-auto mt-5 w-[min(64vw,256px)] p-2">
        <div className="relative aspect-[9/16] overflow-hidden rounded-[20px] bg-[#120A26]">
          {ready ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shown.url!} alt={`${c.alt}: ${c.tabs[kind]}, ${c.templates[template]}`} data-card={key} className="h-full w-full" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center text-[14px] text-ivory/85" role="status">
              {failed ? c.failed : c.loading}
              {failed && (
                <AButton variant="glass" onClick={() => setAttempt((n) => n + 1)}>
                  {c.retry}
                </AButton>
              )}
            </div>
          )}
        </div>
      </Glass>
      {kind === "share" && (
        <div className="mt-6 flex flex-col gap-5">
          <label className="mx-auto flex min-h-11 cursor-pointer items-center gap-3 text-[14px] font-semibold text-ivory">
            <input type="checkbox" checked={showName} onChange={(e) => onShowName(e.target.checked)} className="h-5 w-5 shrink-0 accent-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory" />
            {c.showName}
          </label>
          {chosen.length > 1 && (
            <fieldset>
              <legend className="mx-auto text-center text-[14px] text-ivory/85">{c.line}</legend>
              <div className="mt-3 flex flex-col gap-2">
                {chosen.map((id) => (
                  <label
                    key={id}
                    className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl px-5 py-2.5 text-[14px] leading-snug transition has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ivory ${line === id ? "border border-gold/70 bg-[#120A26] text-ivory" : "ar-glass text-ivory/90 hover:bg-white/10"}`}
                  >
                    <input type="radio" name="line" className="sr-only" checked={line === id} onChange={() => onLine(id)} />
                    <span className="flex-1">{lines[id].label}</span>
                    {line === id && <Check />}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        </div>
      )}
      <fieldset className="mt-7">
        <legend className="mx-auto text-center text-[14px] text-ivory/85">{c.pick}</legend>
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {TEMPLATES.map((d) => (
            <label key={d} className="cursor-pointer rounded-[14px] p-1 text-center outline-1 outline-transparent transition has-checked:outline-2 has-checked:outline-gold has-focus-visible:outline-2 has-focus-visible:outline-ivory">
              <input type="radio" name="template" className="sr-only" checked={template === d} onChange={() => onTemplate(d)} />
              <Thumb kind={kind} template={d} version={version} load={load} />
              <span className={`mt-1.5 block pb-1 text-[12px] font-semibold ${template === d ? "text-gold" : "text-ivory/80"}`}>{c.templates[d]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-6 flex flex-col gap-3">
        <AButton onClick={() => onDownload(kind)} disabled={!ready}>
          {c.download}
        </AButton>
        {kind === "share" && (
          <>
            <AButton variant="glass" onClick={onShare} disabled={!ready}>
              {c.send}
            </AButton>
            <AButton variant="glass" onClick={onCopy} aria-describedby="copy-note">
              {c.copy}
            </AButton>
            <p id="copy-note" className="text-center text-[13px] leading-relaxed text-ivory/80">
              {c.copyNote}
            </p>
          </>
        )}
        <Status>{status}</Status>
        <GoldArrow label={c.next} onClick={onNext} />
      </div>
    </AScreen>
  );
}

function DownloadButtons({ t, empty, onLetter, onCard }: { t: Dict; empty: boolean; onLetter: () => void; onCard: (k: CardKind) => void }) {
  return (
    <div className="grid gap-2.5">
      <AButton onClick={onLetter} disabled={empty}>
        {t.letter.download}
      </AButton>
      <AButton variant="glass" onClick={() => onCard("share")}>
        {t.card.downloadShare}
      </AButton>
      <AButton variant="glass" className="px-3" onClick={() => onCard("personal")}>
        {t.card.downloadPersonal}
      </AButton>
    </div>
  );
}

export function Done({ t, lang, empty, status, onLetter, onCard, onRead, onAgain }: {
  t: Dict; lang: Lang; empty: boolean; status: string; onLetter: () => void; onCard: (k: CardKind) => void; onRead: () => void; onAgain: () => void;
}) {
  const c = t.done;
  return (
    <AScreen className="pb-8">
      <Logos />
      <AHeading lead={c.lead} rest={c.rest} className="mt-14 text-[clamp(30px,8.6vw,42px)]" />
      <p className="mt-4 text-[15px] leading-relaxed text-ivory/90">{c.body}</p>
      <Glass className="mt-9 p-7">
        <p className="mb-4 text-[14px] leading-relaxed text-ivory/85">{c.last}</p>
        <DownloadButtons t={t} empty={empty} onLetter={onLetter} onCard={onCard} />
        <AButton variant="glass" className="mt-2.5" onClick={onRead}>
          {c.read}
        </AButton>
        <div className="mt-3">
          <Status>{status}</Status>
        </div>
      </Glass>
      <Reminder t={t} lang={lang} className="mt-5" />
      <section className="mt-10">
        <h2 className="text-[19px] font-semibold tracking-[-0.01em]">{c.social}</h2>
        <p className="mt-1 text-[14px] text-ivory/80">{c.socialNote}</p>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {CHANNELS.map((ch) => (
            <li key={ch.id}>
              <a
                href={ch.url}
                target={ch.id === "email" ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="ar-glass flex min-h-15 items-center gap-3.5 rounded-2xl px-4 py-2.5 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
              >
                <ChannelIcon id={ch.id} />
                <span className="min-w-0">
                  <span className="block text-[14px] leading-tight font-semibold">{ch.name}</span>
                  <span className="mt-0.5 block truncate text-[12.5px] text-ivory/75">{ch.detail}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-8">
        <AButton variant="ghost" onClick={onAgain}>
          {c.again}
        </AButton>
      </div>
    </AScreen>
  );
}

function ChannelIcon({ id }: { id: (typeof CHANNELS)[number]["id"] }) {
  const shape = {
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17" cy="7" r=".7" fill="currentColor" />
      </>
    ),
    whatsapp: (
      <>
        <path d="M3.5 20.5 4.8 16a8.5 8.5 0 1 1 3.3 3.2z" />
        <path d="M9 8.6c-.4 3.2 2.9 6.6 6.2 6.4l.6-1.7-2-1-1 .9c-1-.4-1.9-1.3-2.3-2.3l.9-1-.9-2z" />
      </>
    ),
    website: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" />
      </>
    ),
    email: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m4 7.5 8 6 8-6" />
      </>
    ),
  }[id];
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold text-tinta">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {shape}
      </svg>
    </span>
  );
}
