import { describe, expect, it } from "vitest";
import { checkLink, LinkTooLongError, NotAWebLinkError } from "@/lib/checker";
import { EXAMPLES } from "@/lib/examples";

describe("checkLink", () => {
  it("gives each example the verdict its display text was written for", async () => {
    const reports = await Promise.all(EXAMPLES.map(({ link }) => checkLink(link)));
    expect(reports.map((r) => [r.verdict, r.domain])).toEqual([
      ["high_risk", "secure-login.xyz"],
      ["high_risk", "rnicrosoft.com"],
      ["suspicious", "bit.ly"],
      ["no_signals", "wikipedia.org"],
    ]);
  });

  it.each([
    ["example.com", "example.com"],
    ["HTTP://Example.com:8080/a", "example.com"],
    ["https://paypal.com@evil.example/", "evil.example"],
    ["http://192.0.2.1/", "192.0.2.1"],
  ])("reads the host of %s", async (link, host) => {
    expect((await checkLink(link)).host).toBe(host);
  });

  it.each(["", "   ", "hello", "hello there.", "ftp://example.com", "mailto:a@example.com", "https://", "constructor", "..."])(
    "throws for %j, which isn't a web link",
    async (text) => {
      await expect(checkLink(text)).rejects.toBeInstanceOf(NotAWebLinkError);
    },
  );

  it("says when a link is too long, instead of saying it isn't one", async () => {
    await expect(checkLink(`https://example.com/${"a".repeat(100_000)}`)).rejects.toBeInstanceOf(LinkTooLongError);
  });
});
