/**
 * The example links, with display text that phishlint doesn't return: the bait
 * name, which letters are fake, and a friendlier explanation. All of it is
 * optional, and every other link is shown without it.
 */
export type DisplayText = {
  /** The name the link wants you to notice. */
  bait?: string;
  /** Letters in the real domain that imitate others. */
  fakeLetters?: string;
  /** Replaces the general explanation for the verdict. */
  say?: string;
  /** Replaces the small label above the address in the eyes scene. */
  note?: string;
};

export type Example = DisplayText & { label: string; link: string };

export const EXAMPLES: [Example, ...Example[]] = [
  {
    label: "Fake PayPal",
    link: "https://paypal.com.secure-login.xyz/verify",
    bait: "paypal.com",
    say: "It wants you to see PayPal. You’d land on secure-login.xyz.",
  },
  {
    label: "Lookalike letters",
    link: "https://rnicrosoft.com/login",
    bait: "microsoft.com",
    fakeLetters: "rn",
    say: "That isn’t an m. It’s an r and an n, side by side.",
  },
  {
    label: "Short link",
    link: "https://bit.ly/3xYz9Qk",
    say: "The real destination is hidden. Ask the sender for the full link.",
    note: "Hidden behind",
  },
  {
    label: "Ordinary link",
    link: "https://en.wikipedia.org/wiki/Anglerfish",
  },
];

const withoutScheme = (link: string) => link.trim().replace(/^https?:\/\//i, "");

export function findExample(link: string): Example | undefined {
  return EXAMPLES.find((e) => withoutScheme(e.link) === withoutScheme(link));
}
