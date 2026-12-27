/**
 * Everything LinkGuard knows about phishlint lives in this file. There are no
 * detection rules here: they all belong in phishlint.
 */
import { analyze, type Report } from "phishlint";

export type { Reason, Report, Verdict } from "phishlint";

/** The text isn't a web link, so there is nothing to check. */
export class NotAWebLinkError extends Error {
  constructor() {
    super("Not a web link");
    this.name = "NotAWebLinkError";
  }
}

/** It may well be a link, but it's too long for phishlint to read. */
export class LinkTooLongError extends Error {
  constructor() {
    super("The link is too long");
    this.name = "LinkTooLongError";
  }
}

/** Loads phishlint, so that later checks need no network. */
export async function loadChecker(): Promise<void> {
  await analyze("example.com");
}

/** Reports on one link without opening it. Throws if it can't be checked. */
export async function checkLink(link: string): Promise<Report> {
  // Loading first means any error after this line is about the link itself.
  await loadChecker();

  // phishlint reads a lone word, such as "hello", as the name of a website.
  if (!/[.:/\\%。．｡]/.test(link)) throw new NotAWebLinkError();

  try {
    return await analyze(link);
  } catch (error) {
    if (error instanceof Error && error.message === "the link is too long") {
      throw new LinkTooLongError();
    }
    throw new NotAWebLinkError();
  }
}
