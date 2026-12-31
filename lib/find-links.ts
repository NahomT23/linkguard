// "http://", and the "hxxp://" people write to stop a link being clickable.
const WITH_SCHEME = /h(?:tt|xx)ps?:[\\/]+[^]+/i;

// "example.com/page", "example[.]com" or "192.0.2.1", without a scheme.
const DOT = String.raw`(?:\.|\[\.\])`;
const BARE = new RegExp(
  String.raw`(?<!\[\.\]|[\p{L}\p{N}@._-])(?:(?:[\p{L}\p{N}_-]+${DOT})+(?<ending>\p{L}{2,}|xn--[a-z0-9-]+)|\d{1,3}(?:\.\d{1,3}){3})(?![\p{L}\p{N}_-])(?:[:/?#@][^]*)?`,
  "iu",
);

// Endings that nearly always mean a file. Real website endings, such as .zip, stay out.
const FILES = /^(?:pdf|docx?|xlsx?|pptx?|txt|csv|jpe?g|png|gif|webp|heic|mp[34]|html?|js|exe|apk)$/i;

const PAIRS: Record<string, string> = { ")": "(", "]": "[", "}": "{" };

/**
 * Finds the links in a message, without repeats. This only locates them: it
 * never decides whether one is risky.
 */
export function findLinks(message: string): string[] {
  const links = new Set<string>();
  for (const word of message.split(/[\s<>"“”«»]+/)) {
    const link = trimEnd(WITH_SCHEME.exec(word)?.[0] ?? findBare(word) ?? "");
    if (link) links.add(link);
  }
  return [...links];
}

function findBare(word: string): string | undefined {
  const match = BARE.exec(word);
  if (!match) return undefined;

  const [text] = match;
  const ending = match.groups?.ending;
  if (ending) {
    const isWholeText = text.endsWith(ending);
    if (isWholeText && FILES.test(ending)) return undefined;
    // A missing space between sentences, as in "Thanks.Please".
    if (isWholeText && /^\p{Lu}\p{Ll}/u.test(ending)) return undefined;
  }
  return text;
}

/** Drops punctuation that belongs to the sentence, not to the link. */
function trimEnd(link: string): string {
  // Counted once and kept up to date, so a long run of brackets stays quick.
  const count: Record<string, number> = {};
  for (const char of link) count[char] = (count[char] ?? 0) + 1;

  let end = link.length;
  for (; end > 0; end--) {
    const last = link[end - 1];
    if (/[.,;:!?'’*…。，、！？）】」]/.test(last)) continue;
    const open = PAIRS[last];
    // Keep a bracket that was opened inside the link, as in "/Bait_(fishing)".
    if (open && count[last] > (count[open] ?? 0)) {
      count[last]--;
      continue;
    }
    break;
  }
  return link.slice(0, end);
}
