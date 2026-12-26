import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const LONG_HOST = `${"very-long-name-that-keeps-going.".repeat(7)}example.com`;
const LONG_LINK = `https://${LONG_HOST}/${"a".repeat(3000)}`;

const input = (page: Page) => page.getByLabel("Paste a link you’re not sure about");
const result = (page: Page) => page.getByRole("region", { name: "Result" });
const title = (page: Page) => result(page).getByRole("heading", { level: 2 });

async function check(page: Page, link: string) {
  await input(page).fill(link);
  await input(page).press("Enter");
}

test("shows each example with its own scene", async ({ page }) => {
  await page.goto("/");
  await expect(title(page)).toHaveText("Don’t open this");
  await expect(page.getByRole("button", { name: "Fake PayPal" })).toHaveAttribute("aria-pressed", "true");

  for (const [name, heading, scene, address] of [
    ["Lookalike letters", "Don’t open this", /anglerfish/, "rnicrosoft.com"],
    ["Short link", "Be careful with this one", /Two eyes/, "bit.ly"],
    ["Ordinary link", "No bait spotted", /Calm water/, "wikipedia.org"],
    ["Fake PayPal", "Don’t open this", /anglerfish/, "secure-login.xyz"],
  ] as const) {
    await page.getByRole("button", { name }).click();
    await expect(page.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
    await expect(title(page)).toHaveText(heading);
    await expect(result(page).getByRole("img", { name: scene })).toBeVisible();
    await expect(result(page).getByText(address, { exact: true }).first()).toBeVisible();
  }
});

test("gives no verdict for other links or text", async ({ page }) => {
  await page.goto("/");
  await check(page, "https://example.com/page");
  await expect(title(page)).toHaveText("Not checked yet");
  await expect(result(page).getByText("example.com", { exact: true })).toBeVisible();
  await expect(page.locator("button[aria-pressed=true]")).toHaveCount(0);

  await check(page, "javascript:alert(1)");
  await expect(title(page)).toHaveText("That isn’t a web link");
  await expect(result(page).getByRole("button", { name: /Copy/ })).toHaveCount(0);
});

test("checking a link sends no network request", async ({ page, context }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  const sent: string[] = [];
  context.on("request", (request) => sent.push(request.url()));
  page.on("websocket", (socket) => sent.push(socket.url()));

  // Prove that the listener would notice a request before relying on it.
  await page.evaluate(() => fetch("/icon.svg?probe").then((r) => r.text()));
  expect(sent).toHaveLength(1);
  sent.length = 0;

  for (const name of ["Lookalike letters", "Short link", "Ordinary link", "Fake PayPal"]) {
    await page.getByRole("button", { name }).click();
    await expect(page.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
  }
  await check(page, "https://bit.ly/3xYz9Qk");
  await expect(title(page)).toHaveText("Be careful with this one");
  await check(page, "https://not-an-example.example.com/private?token=1");
  await expect(title(page)).toHaveText("Not checked yet");
  await check(page, "not a link");
  await expect(title(page)).toHaveText("That isn’t a web link");
  await page.waitForTimeout(1500);

  expect(sent).toEqual([]);
  expect(new URL(page.url()).search).toBe("");
});

test("still checks links with no connection", async ({ page, context }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  await check(page, "https://bit.ly/3xYz9Qk");
  await expect(title(page)).toHaveText("Be careful with this one");
});

test("the link can't leak if the form is sent before the script loads", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await input(page).fill("https://private.example.com/");
  await input(page).press("Enter");
  await page.waitForLoadState();
  expect(page.url()).not.toContain("private");
  await context.close();
});

test("a pasted link is never clickable or loaded", async ({ page }) => {
  await page.goto("/");
  for (const link of [
    "https://paypal.com.secure-login.xyz/verify",
    "https://example.com/<img src=x onerror=alert(1)>",
  ]) {
    await check(page, link);
    const targets = await page.locator("[href], [src], [action]").evaluateAll((nodes) =>
      nodes.map((n) => n.getAttribute("href") ?? n.getAttribute("src") ?? n.getAttribute("action")),
    );
    expect(targets.filter((t) => /secure-login|example\.com|^x$/.test(t ?? ""))).toEqual([]);
    await expect(result(page).locator("a, img:not(svg), iframe")).toHaveCount(0);
  }
});

test("copies a version that can't be clicked", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("button", { name: "Copy a safe-to-share version" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "hxxps://paypal[.]com[.]secure-login[.]xyz/verify",
  );
});

test("works by keyboard and announces the result", async ({ page }) => {
  await page.goto("/");
  await input(page).focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Check link" })).toBeFocused();
  for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
  const short = page.getByRole("button", { name: "Short link" });
  await expect(short).toBeFocused();
  expect(await short.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("solid");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("Be careful with this one");

  await page.getByRole("button", { name: "Check another" }).press("Enter");
  await expect(input(page)).toBeFocused();
  await expect(input(page)).toHaveValue("");
});

test("stops moving when reduced motion is on", async ({ page }) => {
  const animations = () => page.evaluate(() => document.getAnimations().length);
  await page.goto("/");
  expect(await animations()).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await animations()).toBe(0);
});

for (const width of [360, 390, 768, 1280, 2560]) {
  test(`fits a ${width}px screen, even with a very long link`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");

    for (const link of [null, "https://bit.ly/3xYz9Qk", "https://en.wikipedia.org/wiki/Anglerfish", LONG_LINK]) {
      if (link) await check(page, link);
      const problems = await page.evaluate(() => {
        const found: string[] = [];
        if (document.documentElement.scrollWidth > innerWidth) found.push("page scrolls sideways");
        for (const el of document.querySelectorAll("h1,h2,h3,p,li,span,a,button,input,section div")) {
          // The row of examples scrolls on its own, by design.
          if (el.closest("[aria-labelledby=examples]") || el.closest(".sr-only")) continue;
          const box = el.getBoundingClientRect();
          if (box.right > innerWidth + 0.5 || box.left < -0.5) found.push(el.outerHTML.slice(0, 90));
        }
        // The address label stays inside its scene, away from the text below it.
        const scene = document.querySelector('[aria-label="Result"] [role=img]')!.getBoundingClientRect();
        for (const tag of document.querySelectorAll('[aria-label="Result"] .absolute.rounded-xl')) {
          if (tag.getBoundingClientRect().bottom > scene.bottom + 8) found.push("label leaves the scene");
        }
        return found;
      });
      expect(problems).toEqual([]);
    }
  });
}

test("has no accessibility problems that axe can find", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const link of [null, "https://rnicrosoft.com/login", "https://bit.ly/3xYz9Qk", "en.wikipedia.org/wiki/Anglerfish", "example.com"]) {
    if (link) await check(page, link);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.html)])).toEqual([]);
  }
});
