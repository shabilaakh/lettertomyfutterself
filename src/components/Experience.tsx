"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { generateCard } from "@/lib/generate-card";
import { downloadIcs } from "@/lib/generate-ics";
import { downloadBlob, downloadLetter } from "@/lib/download-letter";
import type { PromptId } from "@/lib/config";
import WelcomeScreen from "./WelcomeScreen";
import ReflectionScreen from "./ReflectionScreen";
import LetterEditor from "./LetterEditor";
import LetterPreview from "./LetterPreview";
import DigitalCard from "./DigitalCard";
import CalendarReminder from "./CalendarReminder";
import CompletionScreen from "./CompletionScreen";

const STEPS = ["welcome", "reflection", "editor", "preview", "card", "reminder", "completion"] as const;
type Step = (typeof STEPS)[number];
const CARD_FILE = "a-letter-to-my-future-self.png";

/**
 * Step-based single page. The letter lives only in this component's state:
 * it is never stored, sent, put in a URL, or passed to analytics.
 */
export default function Experience() {
  const [step, setStep] = useState<Step>("welcome");
  const [prompt, setPrompt] = useState<PromptId | null>(null);
  const [letter, setLetter] = useState("");
  const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null);
  const [cardError, setCardError] = useState(false);
  const [cardStatus, setCardStatus] = useState("");
  const [doneStatus, setDoneStatus] = useState("");
  const started = useRef(false);

  const go = useCallback((next: Step) => {
    setStep(next);
    window.history.pushState({ ...(window.history.state ?? {}), step: next }, "");
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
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

  // The card is generic (no letter content), so it is generated once and reused.
  const ensureCard = useCallback(async () => {
    if (card) return card;
    try {
      const blob = await generateCard();
      const next = { blob, url: URL.createObjectURL(blob) };
      setCard(next);
      setCardError(false);
      track("card_generated");
      return next;
    } catch {
      setCardError(true);
      return null;
    }
  }, [card]);

  const downloadCard = async (setStatus: (s: string) => void) => {
    const c = await ensureCard();
    if (!c) return setStatus("Kartu gagal dibuat. Coba muat ulang halaman.");
    downloadBlob(c.blob, CARD_FILE);
    track("card_downloaded");
    setStatus("Kartu sudah diunduh. Kalau tidak muncul, tekan lama gambar kartu lalu pilih Simpan.");
  };

  const shareCard = async (setStatus: (s: string) => void) => {
    const c = await ensureCard();
    if (!c) return setStatus("Kartu gagal dibuat. Coba muat ulang halaman.");
    const file = new File([c.blob], CARD_FILE, { type: "image/png" });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.share && nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({ files: [file], title: "A Letter to My Future Self" });
        track("card_shared", { method: "web_share" });
        setStatus("");
      } catch {
        /* share sheet closed */
      }
      return;
    }
    downloadBlob(c.blob, CARD_FILE);
    track("card_shared", { method: "fallback_download" });
    setStatus("Perangkatmu belum mendukung bagikan langsung. Kartu sudah diunduh, unggah dari galeri ke Story-mu.");
  };

  const addCalendar = () => {
    try {
      downloadIcs();
      track("calendar_downloaded");
      return true;
    } catch {
      return false;
    }
  };

  const restart = () => {
    setLetter("");
    setPrompt(null);
    setCardStatus("");
    setDoneStatus("");
    started.current = false;
    go("welcome");
  };

  return (
    <main className="relative flex min-h-dvh flex-col overflow-x-hidden">
      {step === "welcome" && (
        <WelcomeScreen
          onStart={() => {
            if (!started.current) track("start_campaign");
            started.current = true;
            go("reflection");
          }}
        />
      )}
      {step === "reflection" && (
        <ReflectionScreen
          selected={prompt}
          onSelect={(id) => {
            setPrompt(id);
            if (id) track("prompt_selected", { prompt: id });
          }}
          onBack={() => go("welcome")}
          onContinue={() => go("editor")}
        />
      )}
      {step === "editor" && (
        <LetterEditor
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
      {step === "preview" && <LetterPreview letter={letter} onEdit={() => go("editor")} onBack={() => go("editor")} onGenerate={() => {
            void ensureCard();
            go("card");
          }}
        />}
      {step === "card" && (
        <DigitalCard
          cardUrl={card?.url ?? null}
          error={cardError}
          status={cardStatus}
          onDownload={() => downloadCard(setCardStatus)}
          onShare={() => shareCard(setCardStatus)}
          onBack={() => go("preview")}
          onContinue={() => go("reminder")}
        />
      )}
      {step === "reminder" && (
        <CalendarReminder
          onAddCalendar={addCalendar}
          onBack={() => go("card")}
          onDone={() => {
            track("campaign_completed");
            go("completion");
          }}
        />
      )}
      {step === "completion" && (
        <CompletionScreen
          status={doneStatus}
          onDownloadLetter={() => {
            if (!letter.trim()) return setDoneStatus("Suratmu sudah tidak ada di halaman ini. Tulis surat baru untuk mengunduhnya.");
            downloadLetter(letter);
            track("letter_downloaded");
            setDoneStatus("File surat (.txt) sudah diunduh ke perangkatmu.");
          }}
          onDownloadCard={() => downloadCard(setDoneStatus)}
          onAddCalendar={() => setDoneStatus(addCalendar() ? "File kalender sudah diunduh. Buka file itu, lalu pilih Tambahkan ke Kalender." : "File kalender belum bisa dibuat di browser ini.")}
          onShare={() => shareCard(setDoneStatus)}
          onRestart={restart}
        />
      )}
    </main>
  );
}
