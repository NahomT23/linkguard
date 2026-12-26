import { checkLink, NotAWebLinkError, NotCheckedYetError, type Report } from "./checker";

export type Outcome =
  | { kind: "report"; link: string; report: Report }
  | { kind: "not_checked"; link: string; host: string }
  | { kind: "not_a_link" }
  | { kind: "failed"; link: string };

/** Checks a link and turns every way that can end into something to show. */
export async function runCheck(text: string): Promise<Outcome> {
  const link = text.trim();
  try {
    return { kind: "report", link, report: await checkLink(link) };
  } catch (error) {
    if (error instanceof NotAWebLinkError) return { kind: "not_a_link" };
    if (error instanceof NotCheckedYetError) {
      return { kind: "not_checked", link, host: error.host };
    }
    return { kind: "failed", link };
  }
}
