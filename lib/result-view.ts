import type { Verdict } from "./checker";
import { findExample } from "./examples";
import { defang, splitLink, type Part } from "./link-text";
import type { Outcome } from "./outcome";

export type Scene =
  | { kind: "fish"; address: string; bait?: string }
  | { kind: "eyes"; address: string; note: string }
  | { kind: "calm"; address: string };

export type ResultView = {
  title: string;
  say: string;
  scene: Scene;
  parts: Part[];
  why: string[];
  /** Text for the copy button, or undefined when there is nothing to copy. */
  copyText?: string;
};

const TITLES: Record<Verdict, string> = {
  high_risk: "Don’t open this",
  suspicious: "Be careful with this one",
  no_signals: "No bait spotted",
};

const SAY: Record<Verdict, (address: string) => string> = {
  high_risk: (address) => `You’d land on ${address}.`,
  suspicious: () => "Something about this link looks odd. Check with the sender before you open it.",
  no_signals: () =>
    "We found no warning signs. That isn’t a promise it’s safe, so check that you know the sender.",
};

/** Decides what the result section says and which sea scene it shows. */
export function toResultView(outcome: Outcome): ResultView {
  if (outcome.kind === "report") {
    const { link, report } = outcome;
    const extra = findExample(link);
    const registered = report.domain ?? report.host;
    const address = registered ?? "Unknown address";

    const scene: Scene =
      report.verdict === "high_risk"
        ? { kind: "fish", address, bait: extra?.bait }
        : report.verdict === "suspicious"
          ? { kind: "eyes", address, note: extra?.note ?? "The address in your link" }
          : { kind: "calm", address };

    return {
      title: TITLES[report.verdict],
      say: extra?.say ?? SAY[report.verdict](address),
      scene,
      parts: splitLink(link, registered, extra),
      why: report.reasons.map((reason) => reason.message),
      copyText: defang(link),
    };
  }

  if (outcome.kind === "not_a_link") {
    return {
      title: "That isn’t a web link",
      say: "Paste the whole address, such as example.com/page.",
      scene: { kind: "eyes", address: "Nothing to check", note: "No address found" },
      parts: [],
      why: [],
    };
  }

  if (outcome.kind === "not_checked") {
    return {
      title: "Not checked yet",
      say: "This preview only knows the four examples. Real results arrive when phishlint is connected.",
      scene: { kind: "eyes", address: outcome.host, note: "The address in your link" },
      parts: [],
      why: [],
      copyText: defang(outcome.link),
    };
  }

  return {
    title: "Not checked yet",
    say: "The check didn’t finish, so we can’t tell you anything about this link. Try again.",
    scene: { kind: "eyes", address: "No result", note: "Something went wrong" },
    parts: [],
    why: [],
    copyText: defang(outcome.link),
  };
}
