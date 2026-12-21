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
import ChooseLook, { type Look } from "./ChooseLook";
import {
  ArchiveCard,
  ArchiveCompletion,
  ArchiveEditor,
  ArchivePreview,
  ArchiveReflection,
  ArchiveReminder,
  ArchiveWelcome,
} from "./archive/screens";

const STEPS = ["choose", "welcome", "reflection", "editor", "preview", "card", "reminder", "completion"] as const;
type Step = (typeof STEPS)[number];
const CARD_FILE = "a-letter-to-my-future-self.png";

/**
 * Step-based single page. The letter lives only in this component's state:
 * it is never stored, sent, put in a URL, or passed to analytics.
 */
export default function Experience() {
  const [step, setStep] = useState<Step>("choose");
  // Look only changes visuals. It is kept in memory, never stored, sent or tracked.
  const [look, setLook] = useState<Look>("female");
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
    window.history.replaceState({ ...(window.history.state ?? {}), step: "choose" }, "");
    const onPop = (e: PopStateEvent) => {
      const s = (e.state?.step as Step) ?? "choose";
      if (STEPS.includes(s)) setStep(s);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // The card is generic (no letter content), so it is generated once and reused.
  const ensureCard = useCallback(async () => {
    if (card) return card;
    try {
      const blob = await generateCard(look);
      const next = { blob, url: URL.createObjectURL(blob) };
      setCard(next);
      setCardError(false);
      track("card_generated");
      return next;
    } catch {
      setCardError(true);
      return null;
    }
  }, [card, look]);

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

  const chooseLook = (next: Look) => {
    if (next !== look) {
      if (card) URL.revokeObjectURL(card.url);
      setCard(null);
    }
    setLook(next);
    go("welcome");
  };

  const male = look === "male";
  const Welcome = male ? ArchiveWelcome : WelcomeScreen;
  const Reflection = male ? ArchiveReflection : ReflectionScreen;
  const Editor = male ? ArchiveEditor : LetterEditor;
  const Preview = male ? ArchivePreview : LetterPreview;
  const Card = male ? ArchiveCard : DigitalCard;
  const Reminder = male ? ArchiveReminder : CalendarReminder;
  const Completion = male ? ArchiveCompletion : CompletionScreen;

  return (
    <main className={`relative flex min-h-dvh flex-col overflow-x-hidden ${male ? "bg-[#1B0F36]" : ""}`}>
      {step === "choose" && <ChooseLook onChoose={chooseLook} />}
      {step === "welcome" && (
        <Welcome
          onSwitch={() => go("choose")}
          onStart={() => {
            if (!started.current) track("start_campaign");
            started.current = true;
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
      {step === "preview" && <Preview letter={letter} onEdit={() => go("editor")} onBack={() => go("editor")} onGenerate={() => {
            void ensureCard();
            go("card");
          }}
        />}
      {step === "card" && (
        <Card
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
        <Reminder
          onAddCalendar={addCalendar}
          onBack={() => go("card")}
          onDone={() => {
            track("campaign_completed");
            go("completion");
          }}
        />
      )}
      {step === "completion" && (
        <Completion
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
