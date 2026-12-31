import { describe, expect, it } from "vitest";
import { findLinks } from "@/lib/find-links";
import { runCheck } from "@/lib/outcome";

describe("findLinks", () => {
  it.each<[string, string[]]>([
    ["Your parcel is held: https://usps.com-track.top/a?b=1. Pay now!", ["https://usps.com-track.top/a?b=1"]],
    ["see example.com/page, or (www.example.org)", ["example.com/page", "www.example.org"]],
    ["<https://a.example/x> \"https://b.example\"", ["https://a.example/x", "https://b.example"]],
    ["Click:https://a.example/\nthen https://a.example/", ["https://a.example/"]],
    ["wiki https://en.wikipedia.org/wiki/Bait_(fishing) (https://a.example/b)", ["https://en.wikipedia.org/wiki/Bait_(fishing)", "https://a.example/b"]],
    ["go https://a.example/?u=https://b.example/ ok", ["https://a.example/?u=https://b.example/"]],
    ["defanged hxxps://evil[.]example/x and evil[.]com", ["hxxps://evil[.]example/x", "evil[.]com"]],
    ["login at 192.0.2.1/login or PAYPA1.COM", ["192.0.2.1/login", "PAYPA1.COM"]],
    ["Cyrillic pаypal.com here", ["pаypal.com"]],
    ["open paypal.com@evil.example/login now", ["paypal.com@evil.example/login"]],
    ["open http:\\\\evil.example now", ["http:\\\\evil.example"]],
    ["mail me@example.com about invoice.pdf at 3.50 e.g. today.Thanks", []],
    ["[spam]evil.example is here", ["evil.example"]],
    ["nothing to see here", []],
  ])("%s", (message, links) => {
    expect(findLinks(message)).toEqual(links);
  });

  it("stays fast on hostile text", () => {
    const start = performance.now();
    for (const piece of ["a.", "a-", "a[.]", "1.", ")", "a:", "http"]) findLinks(`x ${piece.repeat(50_000)}`);
    for (const closing of [")", "]", "}", ")."]) {
      expect(findLinks(`http://a.example/${closing.repeat(50_000)}`)).toEqual(["http://a.example/"]);
    }
    expect(performance.now() - start).toBeLessThan(2000);
  });
});

describe("runCheck on a message", () => {
  it("puts the riskiest link first", async () => {
    const outcomes = await runCheck(
      `Hi! en.wikipedia.org/wiki/Bait https://a.example/${"a".repeat(100_000)} bit.ly/3xYz9Qk https://rnicrosoft.com/login`,
    );
    expect(outcomes.map((o) => (o.kind === "report" ? o.report.verdict : o.kind))).toEqual([
      "high_risk", "suspicious", "too_long", "no_signals",
    ]);
  });

  it("finds a link that has text stuck to it", async () => {
    expect(await runCheck("Visit:https://rnicrosoft.com/login")).toMatchObject([
      { kind: "report", report: { domain: "rnicrosoft.com" } },
    ]);
  });

  it("says so when there is no link", async () => {
    expect(await runCheck("call me later")).toEqual([{ kind: "not_a_link" }]);
  });
});
