"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { track } from "@/lib/analytics";
import type { CardKind } from "@/lib/card";
import { personalContent, shareContent, shownLine } from "@/lib/cardContent";
import { buildPdf } from "@/lib/pdf";
import { downloadBlob } from "@/lib/download";
import { QUESTIONS, firstUnanswered, picks, reflect } from "@/lib/engine";
import { DICTS, dictFor, fill } from "@/lib/i18n";
import { buildIcs } from "@/lib/ics";
import { sendLead, type Lead } from "@/lib/lead";
import { buildLetter } from "@/lib/letter";
import { CARD_LINK, IS_DRAFT } from "@/lib/config";
import { clearSession, loadSession, newSession, saveSession, type Session, type Step } from "@/lib/session";
import { ArchiveGround } from "./archive/parts";
import { Confirm, DraftStrip, Utility } from "./chrome";
import { Card, Done, EditLetter, Landing, Letter, Name, Opening, Processing, Question, Result, Teaser, Unlock } from "./screens";

type View = "landing" | "processing" | "done" | Step;
type Place = { view: View; question: number };
type Ask = "fresh" | "clear" | "finish" | "reset" | null;

/** Saved data exists only in the browser, so the app starts after hydration. */
export default function Experience() {
  const client = useSyncExternalStore(() => () => {}, () => true, () => false);
  return client ? <App /> : <main className="min-h-dvh" />;
}

function withOutputs(s: Session): Session {
  if (firstUnanswered(s.answers) !== -1) return { ...s, result: null, generatedLetter: null };
  return { ...s, result: reflect(s.answers).map(({ id, score }) => ({ id, score })), generatedLetter: buildLetter(s.answers, dictFor(s.lang, s.name), s.createdAt) };
}

/**
 * One page, one state object, saved to this browser on every change.
 * Answers and letters are never sent, put in a URL, or passed to analytics.
 */
function App() {
  const [loaded] = useState(loadSession);
  const [session, setSession] = useState<Session>(() => loaded.session ?? newSession("id"));
  const [active, setActive] = useState(Boolean(loaded.session));
  const [view, setView] = useState<View>("landing");
  const [saved, setSaved] = useState(loaded.state !== "unavailable");
  // Status holds a key, not text, so it follows a language switch.
  const [status, setStatus] = useState<keyof typeof DICTS.id.status | "">(loaded.state === "corrupt" ? "corrupt" : loaded.state === "unavailable" ? "noStorage" : "");
  const [ask, setAsk] = useState<Ask>(null);
  const [gotLetter, setGotLetter] = useState(false);
  // Handlers read the newest values here, also when several run before a render.
  const live = useRef({ session, active, view });
  const cards = useRef(new Map<string, Promise<Blob>>());

  const t = dictFor(session.lang, session.name);
  const letter = session.editedLetter ?? session.generatedLetter ?? buildLetter(session.answers, t, session.createdAt);
  const stale = session.editedLetter !== null && session.editedFrom !== null && session.editedFrom !== buildLetter(session.answers, t, session.createdAt);

  const commit = (next: Session, nowActive = live.current.active) => {
    const full = withOutputs(next);
    live.current = { ...live.current, session: full, active: nowActive };
    setSession(full);
    setActive(nowActive);
    if (nowActive) setSaved(saveSession(full));
  };
  const update = (patch: Partial<Session>) => commit({ ...live.current.session, ...patch });

  const show = (next: View) => {
    live.current = { ...live.current, view: next };
    setView(next);
    setStatus("");
    setAsk(null);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-heading]")?.focus({ preventScroll: true }));
  };

  /** Screens after the questions need every choice answered. */
  const allowed = (place: Place): Place => {
    const gap = firstUnanswered(live.current.session.answers);
    const free = place.view === "landing" || place.view === "opening" || place.view === "name" || place.view === "question";
    // Sessions started before names were asked continue here.
    if (!live.current.session.name && place.view !== "landing" && place.view !== "opening") return { ...place, view: "name" };
    if (!free && gap !== -1) return { view: "question", question: gap };
    const { unlocked } = live.current.session;
    if (!unlocked && (place.view === "edit" || place.view === "card" || place.view === "done")) return { ...place, view: "letter" };
    if (unlocked && place.view === "unlock") return { ...place, view: "letter" };
    return place;
  };

  const go = (view: View, question = live.current.session.question) => {
    const place = allowed({ view, question });
    window.history.pushState({ ...(window.history.state ?? {}), place }, "");
    if (place.view !== "landing" && place.view !== "done" && place.view !== "processing") update({ step: place.view, question: place.question });
    show(place.view);
  };

  const onPop = (e: PopStateEvent) => {
    const wanted = (e.state?.place as Place | undefined) ?? { view: "landing", question: 0 };
    if (live.current.view === "done") {
      commit(newSession(live.current.session.lang), false);
      return show("landing");
    }
    if (!live.current.active || wanted.view === "landing" || wanted.view === "done" || wanted.view === "processing") return show("landing");
    const place = allowed(wanted);
    update({ step: place.view as Step, question: place.question });
    show(place.view);
  };
  const pop = useRef(onPop);
  useEffect(() => {
    pop.current = onPop;
  });
  useEffect(() => {
    const handler = (e: PopStateEvent) => pop.current(e);
    window.history.replaceState({ ...(window.history.state ?? {}), place: { view: "landing", question: 0 } }, "");
    window.addEventListener("popstate", handler);
    return () => window.removeEventListener("popstate", handler);
  }, []);
  useEffect(() => {
    document.documentElement.lang = session.lang;
    document.title = `${DICTS[session.lang].landing.lead} ${DICTS[session.lang].landing.rest} · Relax Baitullah`;
  }, [session.lang]);

  const begin = () => {
    cards.current.clear();
    setGotLetter(false);
    // A second letter on the same visit does not ask for the same details again.
    commit({ ...newSession(live.current.session.lang), unlocked: live.current.session.unlocked }, true);
    track("reflection_started");
    go("opening", 0);
  };
  const wipe = () => {
    clearSession();
    cards.current.clear();
    commit(newSession(live.current.session.lang), false);
    show("landing");
    setStatus("cleared");
  };

  const loadCard = (kind: CardKind, template = live.current.session.template): Promise<Blob> => {
    const s = live.current.session;
    const content = kind === "share" ? shareContent(s) : personalContent(s);
    const key = `${template}:${JSON.stringify(content)}`;
    const hit = cards.current.get(key);
    if (hit) return hit;
    const made = import("@/lib/card").then((m) => m.generateCard(content, template));
    cards.current.set(key, made);
    made.catch(() => cards.current.delete(key));
    return made;
  };
  const cardName = (kind: CardKind) => (kind === "share" ? t.card.fileShare : t.card.filePersonal);
  const [cardFailed, setCardFailed] = useState(false);
  const downloadCard = async (kind: CardKind) => {
    setStatus("");
    setCardFailed(false);
    try {
      downloadBlob(await loadCard(kind), cardName(kind));
      track(kind === "share" ? "share_card_downloaded" : "personal_card_downloaded");
      setStatus("cardOk");
    } catch {
      setCardFailed(true);
    }
  };
  const copyLink = async () => {
    setCardFailed(false);
    try {
      await navigator.clipboard.writeText(CARD_LINK);
      setStatus("linkOk");
    } catch {
      setStatus("linkFail");
    }
  };
  const shareCard = async () => {
    const kind = "share";
    setCardFailed(false);
    try {
      const file = new File([await loadCard(kind)], cardName(kind), { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          return;
        } catch (e) {
          if ((e as Error).name === "AbortError") return;
        }
      }
      downloadBlob(file, cardName(kind));
      track("share_card_downloaded");
      setStatus("shareFallback");
    } catch {
      setCardFailed(true);
    }
  };
  const downloadLetter = async () => {
    setStatus("");
    setCardFailed(false);
    try {
      downloadBlob(await buildPdf(letter, t, session.lang), t.letter.fileName);
      track("letter_downloaded");
      setGotLetter(true);
      setStatus("letterOk");
    } catch {
      setStatus("letterFail");
    }
  };
  const remind = () => {
    setCardFailed(false);
    try {
      downloadBlob(new Blob([buildIcs(t.calendar)], { type: "text/calendar;charset=utf-8" }), t.calendar.fileName);
      setStatus("icsOk");
    } catch {
      setStatus("icsFail");
    }
  };

  const [draftLead, setDraftLead] = useState(false);
  const unlock = async (lead: Lead) => {
    const result = await sendLead(lead);
    // Only a draft build may continue without the Sheet, and it says so on the next screen.
    const pass = result === "ok" || (IS_DRAFT && result === "not_configured");
    if (!pass) return result;
    setDraftLead(result !== "ok");
    if (result === "ok") track("letter_unlocked");
    update({ unlocked: true });
    if (live.current.view === "unlock") go("letter");
    return "ok" as const;
  };

  const message = cardFailed ? t.card.failed : status ? fill(t.status[status], { url: CARD_LINK }) : "";
  const q = session.question;
  const empty = !letter.trim();

  const dialogs = {
    fresh: { title: t.dialogs.freshTitle, body: t.dialogs.freshBody, ok: t.dialogs.freshOk, run: begin },
    clear: { title: t.dialogs.clearTitle, body: t.dialogs.clearBody, ok: t.dialogs.clearOk, run: wipe },
    reset: { title: t.letter.resetTitle, body: t.letter.resetBody, ok: t.letter.resetOk, run: () => (update({ editedLetter: null, editedFrom: null }), setAsk(null)) },
    finish: {
      title: t.downloads.finishTitle, body: t.downloads.finishBody, ok: t.downloads.finishOk,
      run: () => {
        // Storage is cleared now; the outputs stay in memory until this page is closed.
        clearSession();
        commit(live.current.session, false);
        go("done");
      },
    },
  };

  return (
    <main className="relative flex min-h-dvh flex-col overflow-x-clip bg-[#1B0F36]">
      <DraftStrip t={t} />
      <ArchiveGround>
        {view === "landing" && (
          <Landing t={t} lang={session.lang} onLang={(lang) => update({ lang })} hasSession={active} notice={message} onStart={begin} onResume={() => go(session.step)} onFresh={() => setAsk("fresh")} />
        )}
        {view === "opening" && <Opening t={t} onBack={() => go("landing")} onNext={() => go("name")} />}
        {view === "name" && (
          <Name
            t={t}
            name={session.name}
            onBack={() => go("opening")}
            onNext={(name) => {
              update({ name });
              go("question");
            }}
          />
        )}
        {view === "question" && (
          <Question
            key={q}
            t={t}
            index={q}
            value={QUESTIONS[q].kind === "text" ? ((session.answers[QUESTIONS[q].id] as string | undefined) ?? "") : ""}
            chosen={QUESTIONS[q].kind === "choice" ? picks(session.answers, QUESTIONS[q].id) : []}
            saved={saved}
            onChange={(v) => update({ answers: { ...live.current.session.answers, [QUESTIONS[q].id]: v } })}
            onBack={() => (q === 0 ? go("name") : go("question", q - 1))}
            onNext={() => {
              if (q < QUESTIONS.length - 1) return go("question", q + 1);
              if (firstUnanswered(live.current.session.answers) !== -1) return go("result");
              show("processing");
            }}
          />
        )}
        {view === "processing" && (
          <Processing
            t={t}
            onDone={() => {
              update({ completedAt: new Date().toISOString() });
              track("reflection_completed");
              go("result");
            }}
          />
        )}
        {view === "result" && <Result t={t} themes={reflect(session.answers)} onBack={() => go("question", QUESTIONS.length - 1)} onNext={() => go("letter")} />}
        {view === "letter" && !session.unlocked && <Teaser t={t} letter={letter} onBack={() => go("result")} onUnlock={() => go("unlock")} />}
        {view === "unlock" && <Unlock t={t} lang={session.lang} name={session.name} onBack={() => go("letter")} onSend={unlock} />}
        {view === "letter" && session.unlocked && (
          <Letter
            t={t}
            letter={letter}
            stale={stale}
            status={message}
            notice={draftLead ? t.status.draftLead : undefined}
            onBack={() => go("result")}
            onEdit={() => go("edit")}
            onReset={() => setAsk("reset")}
            onDownload={downloadLetter}
            onRemind={remind}
            onNext={() => go("card")}
          />
        )}
        {view === "edit" && (
          <EditLetter
            t={t}
            letter={letter}
            edited={session.editedLetter !== null}
            saved={saved}
            onChange={(v) => {
              const s = live.current.session;
              update({ editedLetter: v, editedFrom: s.editedLetter === null ? s.generatedLetter : s.editedFrom });
            }}
            onReset={() => setAsk("reset")}
            onBack={() => go("letter")}
            onDone={() => go("letter")}
          />
        )}
        {view === "card" && (
          <Card t={t} kind={session.card} onKind={(card) => update({ card })} template={session.template} onTemplate={(template) => update({ template })} version={JSON.stringify([session.lang, session.name, session.showName, shownLine(session)])} showName={session.showName} onShowName={(showName) => update({ showName })} chosen={picks(session.answers, "stage3_q1")} line={shownLine(session)} onLine={(cardLine) => update({ cardLine })} load={loadCard} status={message} onDownload={downloadCard} onShare={shareCard} onCopy={copyLink} onBack={() => go("letter")} onNext={() => setAsk("finish")} />
        )}
        {view === "done" && <Done t={t} empty={empty} status={message} onLetter={downloadLetter} onCard={downloadCard} onRemind={remind} onAgain={begin} />}
        {view !== "processing" && <Utility lang={session.lang} onLang={(lang) => update({ lang })} onClear={active ? () => setAsk("clear") : undefined} t={t} />}
      </ArchiveGround>
      {ask && (
        <Confirm
          key={ask}
          title={dialogs[ask].title}
          body={dialogs[ask].body}
          ok={dialogs[ask].ok}
          warn={ask === "finish" && !gotLetter ? t.downloads.notYet : undefined}
          cancel={t.common.cancel}
          onOk={dialogs[ask].run}
          onCancel={() => setAsk(null)}
        />
      )}
    </main>
  );
}
