"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { DICTS, type Lang } from "@/lib/i18n";
import { AHeading, AScreen, ArchiveGround, Folder, MetaRow } from "./archive/parts";
import { DraftStrip, LanguageToggle } from "./chrome";

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

/** The language comes from the link (#id or #en). */
export default function PrivacyPage() {
  const lang = useSyncExternalStore<Lang>(subscribe, () => (location.hash === "#en" ? "en" : "id"), () => "id");
  const t = DICTS[lang];
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return (
    <main className="flex min-h-dvh flex-col">
      <DraftStrip t={t} />
      <ArchiveGround>
        <AScreen className="pb-8">
          <MetaRow folio="P" />
          <AHeading lead={t.privacyPage.lead} rest={t.privacyPage.rest} className="mt-12 text-[clamp(36px,10.5vw,52px)]" />
          <Folder className="mt-8" label="[ P ]" meta={t.common.privacy} clip={false}>
            <div className="mt-6 space-y-6">
              {t.privacyPage.sections.map(([title, body]) => (
                <section key={title}>
                  <h2 className="text-[18px] font-semibold">{title}</h2>
                  <p className="mt-1 text-[15.5px] leading-relaxed text-tinta/90">{body}</p>
                </section>
              ))}
            </div>
          </Folder>
          <div className="mt-6 flex items-center justify-between text-[14px]">
            <LanguageToggle lang={lang} onLang={(l) => (location.hash = l)} t={t} />
            <Link href="/" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ivory">
              {t.privacyPage.back}
            </Link>
          </div>
        </AScreen>
      </ArchiveGround>
    </main>
  );
}
