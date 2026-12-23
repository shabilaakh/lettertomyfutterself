"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { downloadBlob } from "@/lib/download-letter";
import { categoryById, MAX_STORY, type CategoryId, type JourneyId } from "@/lib/journey/content";
import { charCount, suggestStoryText } from "@/lib/journey/sentences";
import { deleteEntry, loadDraft, loadEntries, newId, saveDraft, saveEntry, type Entry } from "@/lib/journey/storage";
import { renderStory } from "@/lib/journey/story/render";
import { TEMPLATE_IDS, type TemplateId } from "@/lib/journey/story/types";
import History from "./History";
import { CategoryList, Cover, JourneyChoice } from "./Opening";
import { StoryEditor, StoryFinal, StoryPicker, type StoryImages } from "./Story";
import Writer from "./Writer";

const STEPS = ["cover", "journey", "categories", "write", "story", "edit-story", "final", "history"] as const;
type Step = (typeof STEPS)[number];

type Writing = { entry: Entry | null; category: CategoryId; prompt: string; text: string; restored: boolean };
type StoryState = { entry: Entry; saved: boolean; text: string; title: string; variant: number };

const draftKey = (w: Pick<Writing, "entry" | "category">) => (w.entry ? `entry:${w.entry.id}` : `new:${w.category}`);

/**
 * Single-page flow. Journal text lives in React state and this browser's localStorage;
 * it is never put in a URL, sent over the network, or passed to analytics.
 */
export default function JourneyApp() {
  const [step, setStep] = useState<Step>("cover");
  const [journey, setJourney] = useState<JourneyId>("reflection");
  const [writing, setWriting] = useState<Writing | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [historyError, setHistoryError] = useState("");
  const [story, setStory] = useState<StoryState | null>(null);
  const [images, setImages] = useState<StoryImages>({});
  const [failed, setFailed] = useState(false);
  const [template, setTemplate] = useState<TemplateId | null>(null);
  const [status, setStatus] = useState("");
  const run = useRef(0);
  const urls = useRef<string[]>([]);

  const go = useCallback((next: Step) => {
    setStep(next);
    window.history.pushState({ ...(window.history.state ?? {}), step: next }, "");
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  const back = useCallback(() => window.history.back(), []);

  useEffect(() => {
    track("microsite_visit");
    window.history.replaceState({ ...(window.history.state ?? {}), step: "cover" }, "");
    const onPop = (e: PopStateEvent) => {
      const s = e.state?.step as Step;
      setStep(STEPS.includes(s) ? s : "cover");
      if (s === "history") setEntries(loadEntries());
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      urls.current.forEach((u) => URL.revokeObjectURL(u));
      urls.current = [];
    };
  }, []);

  // Move screen-reader and keyboard focus to the new screen.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else document.querySelector<HTMLElement>("[data-heading]")?.focus({ preventScroll: true });
  }, [step]);

  const openHistory = () => {
    setEntries(loadEntries());
    setHistoryError("");
    go("history");
  };

  const openWriter = (category: CategoryId, entry: Entry | null) => {
    const draft = loadDraft(draftKey({ entry, category }));
    setWriting({
      entry,
      category,
      prompt: draft?.prompt ?? entry?.prompt ?? categoryById(category).prompts[0],
      text: draft?.text ?? entry?.text ?? "",
      restored: !!draft,
    });
    track("journal_opened", { category });
    go("write");
  };

  const updateWriting = (change: Partial<Pick<Writing, "prompt" | "text">>) => {
    if (!writing) return;
    if (!writing.text && change.text) track("journal_started", { category: writing.category });
    const next = { ...writing, ...change };
    setWriting(next);
    saveDraft(draftKey(next), { prompt: next.prompt, text: next.text });
  };

  /** Draws the four designs one after another, so phones never hold four canvases at once. */
  const generate = async (s: StoryState) => {
    const id = ++run.current;
    urls.current.forEach((u) => URL.revokeObjectURL(u));
    urls.current = [];
    setStory(s);
    setImages({});
    setFailed(false);
    setStatus("");
    try {
      for (const t of TEMPLATE_IDS) {
        const blob = await renderStory(t, { text: s.text, title: s.title, variant: s.variant, date: new Date(s.entry.createdAt) });
        if (id !== run.current) return;
        const url = URL.createObjectURL(blob);
        urls.current.push(url);
        setImages((prev) => ({ ...prev, [t]: { blob, url } }));
      }
      track("story_generated");
    } catch {
      if (id === run.current) setFailed(true);
    }
  };

  const openStory = (entry: Entry, saved: boolean) => {
    const next: StoryState = { entry, saved, text: suggestStoryText(entry.text), title: "", variant: 0 };
    setTemplate(null);
    go("story");
    if (charCount(next.text) > MAX_STORY) {
      // No sentence fits: the user shortens it, we never cut it for them.
      run.current++;
      setStory(next);
      setImages({});
      go("edit-story");
    } else void generate(next);
  };

  const save = () => {
    if (!writing || !writing.text.trim()) return;
    const now = Date.now();
    const entry: Entry = {
      id: writing.entry?.id ?? newId(),
      category: writing.category,
      prompt: writing.prompt,
      text: writing.text.trim(),
      createdAt: writing.entry?.createdAt ?? now,
      updatedAt: now,
    };
    const saved = saveEntry(entry);
    if (saved) {
      saveDraft(draftKey(writing), null);
      track("journal_saved", { category: entry.category });
    }
    setWriting({ ...writing, entry, text: entry.text, restored: false });
    openStory(entry, saved);
  };

  const remove = (entry: Entry) => {
    if (!deleteEntry(entry.id)) return setHistoryError("Tulisan belum bisa dihapus. Coba lagi.");
    saveDraft(`entry:${entry.id}`, null);
    setHistoryError("");
    setEntries(loadEntries());
    // Going back must not bring a deleted entry to life again.
    if (writing?.entry?.id === entry.id) setWriting(null);
    if (story?.entry.id === entry.id) setStory(null);
  };

  const image = template ? images[template] : undefined;
  const fileName = `before-the-journey-${template}.png`;

  const download = () => {
    if (!image || !template) return;
    downloadBlob(image.blob, fileName);
    track("story_downloaded", { template });
    setStatus("Story diunduh. Kalau tidak muncul, tekan lama gambar lalu pilih Simpan.");
  };

  const share = async () => {
    if (!image || !template) return;
    track("share_clicked", { template });
    const file = new File([image.blob], fileName, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return; // the user closed the share sheet
      }
    }
    downloadBlob(image.blob, fileName);
    setStatus("Browser ini belum bisa membagikan gambar langsung. Story sudah diunduh, tinggal kamu unggah dari galeri.");
  };

  // Browser back can reach a screen whose data is gone (for example a deleted entry).
  const needsWriting = step === "write" && !writing;
  const needsStory = (step === "story" || step === "edit-story" || step === "final") && !story;
  const needsTemplate = step === "final" && !template;
  const shown: Step = needsWriting || needsStory ? "categories" : needsTemplate ? "story" : step;

  return (
    <main className="relative flex min-h-[calc(100dvh-23px)] flex-col overflow-x-clip">
      {shown === "cover" && <Cover onStart={() => go("journey")} onHistory={openHistory} />}
      {shown === "journey" && (
        <JourneyChoice
          onBack={back}
          onHistory={openHistory}
          onChoose={(j) => {
            setJourney(j);
            track("journey_selected", { journey: j });
            go("categories");
          }}
        />
      )}
      {shown === "categories" && (
        <CategoryList
          journey={journey}
          onSwitch={(j) => {
            if (j === journey) return;
            setJourney(j);
            track("journey_selected", { journey: j });
          }}
          onOpen={(c) => openWriter(c, null)}
          onBack={back}
          onHistory={openHistory}
        />
      )}
      {shown === "write" && writing && (
        <Writer
          category={writing.category}
          prompt={writing.prompt}
          text={writing.text}
          editing={!!writing.entry}
          restored={writing.restored}
          onPrompt={(prompt) => updateWriting({ prompt })}
          onText={(text) => updateWriting({ text })}
          onSave={save}
          onBack={back}
          onHistory={openHistory}
        />
      )}
      {shown === "story" && story && (
        <StoryPicker
          images={images}
          failed={failed}
          saved={story.saved}
          text={story.text}
          selected={template}
          onSelect={setTemplate}
          onConfirm={() => {
            if (template) track("template_selected", { template });
            setStatus("");
            go("final");
          }}
          onEdit={() => go("edit-story")}
          onAgain={() => void generate({ ...story, variant: story.variant + 1 })}
          onBack={back}
          onHistory={openHistory}
        />
      )}
      {shown === "edit-story" && story && (
        <StoryEditor
          source={story.entry.text}
          initialText={story.text}
          initialTitle={story.title}
          onBack={back}
          onApply={(text, title) => {
            void generate({ ...story, text, title });
            back();
          }}
        />
      )}
      {shown === "final" && story && template && (
        <StoryFinal
          image={image}
          template={template}
          category={story.entry.category}
          status={status}
          onEdit={() => go("edit-story")}
          onOther={back}
          onDownload={download}
          onShare={share}
          onRelax={() => track("relax_service_clicked", { category: story.entry.category })}
          onBack={back}
          onHistory={openHistory}
        />
      )}
      {shown === "history" && (
        <History
          entries={entries}
          error={historyError}
          onBack={back}
          onNew={() => go("journey")}
          onEdit={(e) => openWriter(e.category, e)}
          onStory={(e) => openStory(e, true)}
          onDelete={remove}
        />
      )}
    </main>
  );
}
