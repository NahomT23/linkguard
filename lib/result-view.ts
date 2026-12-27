import type { Report, Verdict } from "./checker";
import { findExample } from "./examples";
import { defang, splitLink, type Part } from "./link-text";
import type { Outcome } from "./outcome";

export type Scene =
  | { kind: "fish"; address: string; bait?: string; note?: string }
  | { kind: "eyes"; address: string; note: string }
  | { kind: "calm"; address: string };

export type ResultView = {
  title: string;
  /** A few words for the list of links in a message. */
  short: string;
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

const SHORT: Record<Verdict, string> = {
  high_risk: "Don’t open",
  suspicious: "Be careful",
  no_signals: "No bait spotted",
};

function explain({ verdict, reasons }: Report, address: string | undefined): string {
  switch (verdict) {
    case "high_risk":
      if (!address) return "It isn’t a website address, and it could run code on your device.";
      return sendsYouOn(reasons)
        ? `It opens ${address}, which can send you on to another site.`
        : `You’d land on ${address}.`;
    case "suspicious":
      return "Something about this link looks odd. Check with the sender before you open it.";
    case "no_signals":
      return "We found no warning signs. That isn’t a promise it’s safe, so check that you know the sender.";
  }
}

const sendsYouOn = (reasons: Report["reasons"]) =>
  reasons.some((reason) => reason.check === "embedded_url");

/** Decides what the result section says and which sea scene it shows. */
export function toResultView(outcome: Outcome): ResultView {
  if (outcome.kind === "report") {
    const { link, report } = outcome;
    const extra = findExample(link);
    const registered = report.domain ?? report.host;
    const address = registered ?? "Not a website";

    const scene: Scene =
      report.verdict === "high_risk"
        ? {
            kind: "fish",
            address,
            bait: extra?.bait,
            note: sendsYouOn(report.reasons) ? "Where it goes first" : undefined,
          }
        : report.verdict === "suspicious"
          ? { kind: "eyes", address, note: extra?.note ?? "The address in your link" }
          : { kind: "calm", address };

    return {
      title: TITLES[report.verdict],
      short: SHORT[report.verdict],
      say: extra?.say ?? explain(report, registered),
      scene,
      parts: splitLink(link, registered, extra),
      why: report.reasons.map((reason) => reason.message),
      copyText: defang(link),
    };
  }

  if (outcome.kind === "not_a_link") {
    return {
      title: "That isn’t a web link",
      short: "Not a link",
      say: "We couldn’t find a web address in that. Paste the whole link, such as example.com/page.",
      scene: { kind: "eyes", address: "Nothing to check", note: "No address found" },
      parts: [],
      why: [],
    };
  }

  const tooLong = outcome.kind === "too_long";
  return {
    title: "Not checked",
    short: "Not checked",
    say: tooLong
      ? "This link is too long for us to read, so we can’t tell you anything about it. Check with the sender before you open it."
      : "The check didn’t finish, so we can’t tell you anything about this link. Try again.",
    scene: {
      kind: "eyes",
      address: "No result",
      note: tooLong ? "Too long to check" : "Something went wrong",
    },
    parts: [],
    why: [],
    copyText: defang(outcome.link),
  };
}
