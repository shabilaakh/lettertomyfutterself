import { INSTAGRAM_HANDLE } from "./config";
import { picks, reflect } from "./engine";
import { dictFor, fill, joinList } from "./i18n";
import type { Session } from "./session";

/** Everything a card may show. The drawing code gets this and nothing else. */
export type ShareContent = { kind: "share"; note: string; lines: string[]; sign: string; ask: string; write: string; bio: string; handle: string };
export type PersonalContent = { kind: "personal"; dear: string; title: string; body: string; keep: string; step: string; action: string; campaign: string };
export type CardContent = ShareContent | PersonalContent;

type Pick7 = Record<string, { label: string; share: string; yours: string }>;
type Pick12 = Record<string, { share: string }>;

/** The "hold on to" answer on the share card: the participant's choice, else the first one picked. */
export function shownLine(s: Session): string | undefined {
  const chosen = picks(s.answers, "stage3_q1");
  return chosen.find((a) => a === s.cardLine) ?? chosen[0];
}

/** Reads only stage3_q1, stage4_q3, the date and, when switched on, the name. */
export function shareContent(s: Session): ShareContent {
  const t = dictFor(s.lang, "");
  const first = (t.questions.stage3_q1.options as Pick7)[shownLine(s) ?? ""]?.share;
  const second = (t.questions.stage4_q3.options as Pick12)[picks(s.answers, "stage4_q3")[0] ?? ""]?.share;
  const lines = [first, second].filter((x): x is string => Boolean(x));
  const date = new Date(s.completedAt ?? s.createdAt).toLocaleDateString(t.meta.locale, { day: "numeric", month: "long", year: "numeric" });
  const theme = reflect(s.answers)[0]?.id;
  return {
    kind: "share",
    note: t.card.note,
    lines: lines.length || !theme ? lines : [t.themes[theme].card],
    sign: s.showName && s.name ? `${s.name}, ${date}` : date,
    ask: first ? t.card.ask : t.card.askAlt,
    write: t.card.write,
    bio: t.card.bio,
    handle: INSTAGRAM_HANDLE,
  };
}

export function personalContent(s: Session): PersonalContent {
  const t = dictFor(s.lang, s.name);
  const theme = t.themes[reflect(s.answers)[0].id];
  const options = t.questions.stage3_q1.options as Pick7;
  const mine = picks(s.answers, "stage3_q1").flatMap((a) => options[a]?.yours ?? []);
  return {
    kind: "personal",
    dear: t.card.dear,
    title: theme.title,
    body: theme.body,
    keep: mine.length ? fill(t.card.keep, { x: joinList(mine, t.common.and) }) : "",
    step: t.card.step,
    action: theme.action,
    campaign: t.card.campaign,
  };
}
