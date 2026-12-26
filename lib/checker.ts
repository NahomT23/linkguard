/**
 * Everything LinkGuard knows about phishlint lives in this file.
 *
 * phishlint isn't on npm yet, so for now this returns sample reports for the
 * four example links. Their scores, weights and check names are what phishlint
 * gives for the same links. There are no detection rules here, and any other
 * link throws NotCheckedYetError instead of getting a made-up verdict.
 *
 * Once phishlint is published, replace the body of `checkLink` with a call to
 * it, throw NotAWebLinkError when it rejects the text, and delete SAMPLES.
 * Nothing outside this file needs to change.
 */

export type Verdict = "no_signals" | "suspicious" | "high_risk";

export type Reason = { check: string; weight: number; message: string };

export type Report = {
  score: number;
  verdict: Verdict;
  reasons: Reason[];
  host?: string;
  domain?: string;
};

/** The text isn't a web link, so there is nothing to check. */
export class NotAWebLinkError extends Error {
  constructor() {
    super("Not a web link");
    this.name = "NotAWebLinkError";
  }
}

/** It is a web link, but nothing here can check it yet. */
export class NotCheckedYetError extends Error {
  constructor(readonly host: string) {
    super("Not checked yet");
    this.name = "NotCheckedYetError";
  }
}

/** Reports on one link without opening it. Throws if it isn't a web link. */
export async function checkLink(link: string): Promise<Report> {
  const host = readHost(link);
  const sample = SAMPLES[link.trim().replace(/^https?:\/\//i, "")];
  if (!sample) throw new NotCheckedYetError(host);
  return sample;
}

function readHost(link: string): string {
  const text = link.trim();
  // "mailto:", "javascript:" and so on. A bare "example.com:8080" is fine.
  const otherScheme = /^[a-z][a-z0-9+-]*:(?!\/\/|\d)/i.test(text);
  const address = /^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`;

  if (!otherScheme && URL.canParse(address)) {
    const { protocol, hostname } = new URL(address);
    const isWeb = protocol === "http:" || protocol === "https:";
    if (isWeb && (/[^.]\.[^.]/.test(hostname) || hostname.startsWith("["))) {
      return hostname;
    }
  }
  throw new NotAWebLinkError();
}

const SAMPLES: Record<string, Report | undefined> = {
  "paypal.com.secure-login.xyz/verify": {
    score: 80,
    verdict: "high_risk",
    reasons: [
      {
        check: "brand_misplaced",
        weight: 65,
        message:
          "It starts with paypal.com, but the real domain is secure-login.xyz, which PayPal doesn’t own.",
      },
      {
        check: "risky_tld",
        weight: 15,
        message: "It ends in .xyz, which is often used for scams.",
      },
    ],
    host: "paypal.com.secure-login.xyz",
    domain: "secure-login.xyz",
  },
  "rnicrosoft.com/login": {
    score: 65,
    verdict: "high_risk",
    reasons: [
      {
        check: "brand_lookalike",
        weight: 65,
        message: "rnicrosoft.com swaps characters to look like Microsoft.",
      },
    ],
    host: "rnicrosoft.com",
    domain: "rnicrosoft.com",
  },
  "bit.ly/3xYz9Qk": {
    score: 30,
    verdict: "suspicious",
    reasons: [
      {
        check: "shortener",
        weight: 30,
        message: "bit.ly is a link shortener, so you can’t see where it ends up.",
      },
    ],
    host: "bit.ly",
    domain: "bit.ly",
  },
  "en.wikipedia.org/wiki/Anglerfish": {
    score: 0,
    verdict: "no_signals",
    reasons: [],
    host: "en.wikipedia.org",
    domain: "wikipedia.org",
  },
};
