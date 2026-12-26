import { describe, expect, it } from "vitest";
import { checkLink, NotAWebLinkError, NotCheckedYetError } from "@/lib/checker";
import { EXAMPLES } from "@/lib/examples";

describe("checkLink", () => {
  it("reports on each example, with a score that is the sum of its reasons", async () => {
    const verdicts = [];
    for (const { link } of EXAMPLES) {
      const report = await checkLink(link);
      expect(report.score).toBe(report.reasons.reduce((sum, r) => sum + r.weight, 0));
      verdicts.push(report.verdict);
    }
    expect(verdicts).toEqual(["high_risk", "high_risk", "suspicious", "no_signals"]);
  });

  it("accepts an example without https://", async () => {
    expect((await checkLink(" rnicrosoft.com/login ")).domain).toBe("rnicrosoft.com");
  });

  it.each([
    ["example.com", "example.com"],
    ["HTTP://Example.com:8080/a", "example.com"],
    ["example.com:8080/a", "example.com"],
    ["https://paypal.com@evil.example/", "evil.example"],
    ["http://[2001:db8::1]/", "[2001:db8::1]"],
  ])("never invents a verdict for %s", async (link, host) => {
    const error = await checkLink(link).catch((e) => e);
    expect(error).toBeInstanceOf(NotCheckedYetError);
    expect(error.host).toBe(host);
  });

  it.each([
    "", "   ", "hello", "hello there.", "ftp://example.com", "mailto:a@example.com",
    "javascript:alert(1)", "data:text/html,a.b", "https://", "constructor", "...",
  ])("throws for %j, which isn't a web link", async (text) => {
    await expect(checkLink(text)).rejects.toBeInstanceOf(NotAWebLinkError);
  });
});
