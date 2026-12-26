export type PartKind = "rest" | "bait" | "real" | "fake" | "real_end";
export type Part = { text: string; kind: PartKind };

/** Swaps the dots and "http" so that apps don't turn the text into a link. */
export function defang(link: string): string {
  return link.replace(/^http/i, "hxxp").replace(/\./g, "[.]");
}

/** Shortens an address from the front, because its end shows who owns it. */
export function shortenAddress(address: string, max = 48): string {
  return address.length > max ? `…${address.slice(-max)}` : address;
}

function shortenMiddle(text: string): string {
  return text.length > 200 ? `${text.slice(0, 120)}…${text.slice(-60)}` : text;
}

// Invisible and text-reversing characters could make a link look like another.
const INVISIBLE = /[\u0000-\u001f\u007f-\u009f\u00ad\u061c\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g;

/**
 * Splits a link for display, picking out the real domain and, if they are
 * known, the bait and the fake letters. This only labels text: it never
 * decides whether a link is risky.
 */
export function splitLink(
  link: string,
  domain: string | undefined,
  hints: { bait?: string; fakeLetters?: string } = {},
): Part[] {
  const text = link.replace(INVISIBLE, encodeURIComponent);
  const [, start, authority, path] =
    /^((?:https?:[\\/]*)?(?:[^\\/?#]*@)?)([^\\/?#]*)([^]*)$/i.exec(text)!;
  const port = /:\d*$/.exec(authority)?.[0] ?? "";
  const host = authority.slice(0, authority.length - port.length);

  const lower = host.toLowerCase();
  const found = domain && (lower === domain || lower.endsWith(`.${domain}`));
  // For example, an address in another alphabet that the report gives in ASCII.
  if (!found) return [{ text: shortenMiddle(text), kind: "rest" }];

  const before = start + host.slice(0, -domain.length);
  const real = host.slice(-domain.length);
  const after = port + path;
  const parts: Part[] = [];

  const { bait, fakeLetters } = hints;
  const baitAt = bait ? before.lastIndexOf(bait) : -1;
  if (bait && baitAt >= 0) {
    parts.push(
      { text: shortenMiddle(before.slice(0, baitAt)), kind: "rest" },
      { text: bait, kind: "bait" },
      { text: shortenMiddle(before.slice(baitAt + bait.length)), kind: "rest" },
    );
  } else {
    parts.push({ text: shortenMiddle(before), kind: "rest" });
  }

  if (fakeLetters && real.startsWith(fakeLetters)) {
    parts.push(
      { text: fakeLetters, kind: "fake" },
      { text: real.slice(fakeLetters.length), kind: "real_end" },
    );
  } else {
    parts.push({ text: real, kind: "real" });
  }

  parts.push({ text: shortenMiddle(after), kind: "rest" });
  return parts.filter((part) => part.text);
}
