import { checkLink, LinkTooLongError, NotAWebLinkError, type Report } from "./checker";
import { findLinks } from "./find-links";

export type Outcome =
  | { kind: "report"; link: string; report: Report }
  | { kind: "too_long"; link: string }
  | { kind: "not_a_link" }
  | { kind: "failed"; link: string };

/** At least one outcome, riskiest first. */
export type Outcomes = [Outcome, ...Outcome[]];

/**
 * Checks a link, or every link in a message, and turns every way that can end
 * into something to show.
 */
export async function runCheck(text: string): Promise<Outcomes> {
  const pasted = text.trim();

  // With no spaces it is probably one link, so let phishlint read all of it.
  if (!/\s/.test(pasted)) {
    const outcome = await checkOne(pasted);
    if (outcome.kind !== "not_a_link") return [outcome];
  }

  const checked = await Promise.all(findLinks(pasted).map(checkOne));
  const [first, ...rest] = checked
    .filter((outcome) => outcome.kind !== "not_a_link")
    .sort((a, b) => risk(b) - risk(a));
  return first ? [first, ...rest] : [{ kind: "not_a_link" }];
}

async function checkOne(link: string): Promise<Outcome> {
  try {
    return { kind: "report", link, report: await checkLink(link) };
  } catch (error) {
    if (error instanceof NotAWebLinkError) return { kind: "not_a_link" };
    if (error instanceof LinkTooLongError) return { kind: "too_long", link };
    return { kind: "failed", link };
  }
}

/** A link we couldn't check comes before those with no warning signs. */
function risk(outcome: Outcome): number {
  if (outcome.kind !== "report") return 0.5;
  return outcome.report.verdict === "no_signals" ? 0 : outcome.report.score;
}
