import { describe, expect, it } from "vitest";
import type { Report } from "@/lib/checker";
import { EXAMPLES } from "@/lib/examples";
import { defang, shortenAddress, splitLink } from "@/lib/link-text";
import { runCheck } from "@/lib/outcome";
import { toResultView } from "@/lib/result-view";

const flat = (parts: ReturnType<typeof splitLink>) => parts.map((p) => [p.text, p.kind]);

describe("splitLink", () => {
  it("splits the examples the way the design does", () => {
    expect(
      flat(splitLink("https://paypal.com.secure-login.xyz/verify", "secure-login.xyz", { bait: "paypal.com" })),
    ).toEqual([
      ["https://", "rest"], ["paypal.com", "bait"], [".", "rest"],
      ["secure-login.xyz", "real"], ["/verify", "rest"],
    ]);
    expect(
      flat(splitLink("https://rnicrosoft.com/login", "rnicrosoft.com", { fakeLetters: "rn" })),
    ).toEqual([
      ["https://", "rest"], ["rn", "fake"], ["icrosoft.com", "real_end"], ["/login", "rest"],
    ]);
  });

  it("marks the real domain, not a copy of it elsewhere in the link", () => {
    expect(flat(splitLink("https://evil.example:x@a.evil.example:81/evil.example", "evil.example"))).toEqual([
      ["https://evil.example:x@a.", "rest"], ["evil.example", "real"], [":81/evil.example", "rest"],
    ]);
  });

  it("shows plain text when it can't find the domain", () => {
    expect(flat(splitLink("https://notevil.example/", "evil.example"))).toEqual([
      ["https://notevil.example/", "rest"],
    ]);
    expect(flat(splitLink("https://пример.example/", undefined))).toHaveLength(1);
  });

  it("makes text-reversing characters visible", () => {
    expect(splitLink("https://a.example/\u202egnp", "a.example").at(-1)?.text).toBe("/%E2%80%AEgnp");
  });
});

it("keeps the end of a long address, which shows who owns it", () => {
  const short = shortenAddress(`${"paypal.com.".repeat(20)}evil.example`);
  expect(short).toHaveLength(49);
  expect(short).toMatch(/^….*evil\.example$/);
});

it("makes a copied link unclickable", () => {
  expect(defang("https://a.example/x?u=b.example")).toBe("hxxps://a[.]example/x?u=b[.]example");
});

describe("toResultView", () => {
  const report = (verdict: Report["verdict"]): Report => ({
    score: 0, verdict, reasons: [], host: "login.evil.example", domain: "evil.example",
  });
  const view = (r: Report) =>
    toResultView({ kind: "report", link: "https://login.evil.example/", report: r });

  it("works for any link, with no bait name or fake letters", () => {
    expect(view(report("high_risk")).scene).toEqual({
      kind: "fish", address: "evil.example", bait: undefined, note: undefined,
    });
    expect(view(report("suspicious")).scene.kind).toBe("eyes");
    expect(view(report("no_signals")).scene.kind).toBe("calm");
  });

  it("doesn't claim that a redirect ends at its first site", async () => {
    const [outcome] = await runCheck("https://google.com/url?q=https://paypa1.com");
    const { say, scene } = toResultView(outcome);
    expect(say).toBe("It opens google.com, which can send you on to another site.");
    expect(scene).toMatchObject({ kind: "fish", note: "Where it goes first" });
  });

  it("explains a link that has no address", async () => {
    const [outcome] = await runCheck("javascript:alert(1)");
    const { say, scene } = toResultView(outcome);
    expect(say).toContain("run code");
    expect(scene.address).toBe("Not a website");
  });

  it("falls back to the host when nobody registered the address", () => {
    expect(view({ ...report("high_risk"), host: "192.0.2.1", domain: undefined }).scene.address).toBe("192.0.2.1");
  });

  it("never calls a link safe", async () => {
    const outcomes = await Promise.all(
      [...EXAMPLES.map((e) => e.link), "example.com", "nope"].map(runCheck),
    );
    const views = [
      ...outcomes.flat().map(toResultView),
      ...(["high_risk", "suspicious", "no_signals"] as const).map((v) => view(report(v))),
      toResultView({ kind: "failed", link: "example.com" }),
      toResultView({ kind: "too_long", link: "example.com" }),
    ];
    for (const { title, say, why } of views) {
      // The one allowed use is the sentence that says we can't promise it.
      const words = [title, say, ...why].join(" ").replace("That isn’t a promise it’s safe", "");
      expect(words).not.toMatch(/\bsafe|\bsecure\b(?!-login)/i);
    }
  });
});
