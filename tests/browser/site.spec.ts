import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import encodeQR from "qr";

const LONG_HOST = `${"very-long-name-that-keeps-going.".repeat(7)}example.com`;
const LONG_LINK = `https://${LONG_HOST}/${"a".repeat(3000)}`;

const input = (page: Page) => page.getByLabel("Paste a link or message");
const result = (page: Page) => page.getByRole("region", { name: "Result" });
const title = (page: Page) => result(page).getByRole("heading", { level: 2 });

/** Waits until the service worker has saved the site. */
async function savedForOffline(page: Page) {
  await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/")))).toBe(true);
}

async function check(page: Page, link: string) {
  await input(page).fill(link);
  await input(page).press("Enter");
}

test("shows each example with its own scene", async ({ page }) => {
  await page.goto("/");
  await expect(title(page)).toHaveText("Don’t open this");
  await expect(page.getByRole("button", { name: "Fake PayPal" })).toHaveAttribute("aria-pressed", "true");

  for (const [name, heading, scene, address] of [
    ["Lookalike", "Don’t open this", /anglerfish/, "rnicrosoft.com"],
    ["Short link", "Be careful with this one", /Two eyes/, "bit.ly"],
    ["Normal", "No bait spotted", /Calm water/, "wikipedia.org"],
    ["Fake PayPal", "Don’t open this", /anglerfish/, "secure-login.xyz"],
  ] as const) {
    await page.getByRole("button", { name }).click();
    await expect(page.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
    await expect(title(page)).toHaveText(heading);
    await expect(result(page).getByRole("img", { name: scene })).toBeVisible();
    await expect(result(page).getByText(address, { exact: true }).first()).toBeVisible();
  }
});

test("checks any link, and says when text isn't one", async ({ page }) => {
  await page.goto("/");
  await check(page, "https://paypa1.com/login");
  await expect(title(page)).toHaveText("Don’t open this");
  await expect(result(page).getByText("paypa1.com", { exact: true }).first()).toBeVisible();
  await expect(page.locator("button[aria-pressed=true]")).toHaveCount(0);

  await check(page, "hello");
  await expect(title(page)).toHaveText("That isn’t a web link");
  await expect(result(page).getByRole("button", { name: /Copy/ })).toHaveCount(0);
});

test("checks every link in a message", async ({ page }) => {
  await page.goto("/");
  await check(page, "Hi, see en.wikipedia.org/wiki/Bait\nthen https://rnicrosoft.com/login today.");
  await expect(title(page)).toHaveText("Don’t open this");
  const links = page.getByRole("list", { name: "2 links in this message, riskiest first" }).getByRole("button");
  await expect(links).toHaveText([/rnicrosoft\.com.*Don’t open/, /wikipedia\.org.*No bait spotted/]);

  await links.nth(1).click();
  await expect(title(page)).toHaveText("No bait spotted");
  await expect(links.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("status")).toContainText("Link 2 of 2");
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});

test("reads a QR code without sending it anywhere", async ({ page, context }) => {
  await page.goto("/");
  await savedForOffline(page);
  await context.setOffline(true);
  const picture = page.getByLabel("Picture of a QR code");

  await picture.setInputFiles({ name: "x.gif", mimeType: "image/gif", buffer: Buffer.from("nope") });
  await expect(page.getByText("We couldn’t read a QR code")).toBeVisible();

  const code = Buffer.from(encodeQR("https://paypa1.com/qr", "gif", { scale: 6 }));
  await picture.setInputFiles({ name: "code.gif", mimeType: "image/gif", buffer: code });
  await expect(input(page)).toHaveValue("https://paypa1.com/qr");
  await expect(title(page)).toHaveText("Don’t open this");
  await expect(page.getByText("We couldn’t read a QR code")).toHaveCount(0);
});

test("checking a link sends no network request", async ({ page, context }) => {
  await page.goto("/");
  await savedForOffline(page);
  await page.waitForLoadState("networkidle");

  const sent: string[] = [];
  context.on("request", (request) => sent.push(request.url()));
  page.on("websocket", (socket) => sent.push(socket.url()));

  // Prove that the listener would notice a request before relying on it.
  await page.evaluate(() => fetch("/icon.svg?probe").then((r) => r.text()));
  expect(sent).toContainEqual(expect.stringContaining("/icon.svg?probe"));
  sent.length = 0;

  for (const name of ["Lookalike", "Short link", "Normal", "Fake PayPal"]) {
    await page.getByRole("button", { name }).click();
    await expect(page.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
  }
  await check(page, "https://bit.ly/3xYz9Qk");
  await expect(title(page)).toHaveText("Be careful with this one");
  await check(page, "https://not-an-example.example.com/private?token=1");
  await expect(title(page)).toHaveText("No bait spotted");
  await check(page, "not a link");
  await expect(title(page)).toHaveText("That isn’t a web link");
  await page.waitForTimeout(1500);

  expect(sent).toEqual([]);
  expect(new URL(page.url()).search).toBe("");
});

test("opens and checks links with no connection", async ({ page, context }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await page.goto("/");
  await savedForOffline(page);
  await context.setOffline(true);
  await page.reload();
  await check(page, "https://paypa1.com/login");
  await expect(title(page)).toHaveText("Don’t open this");
  await expect(input(page)).toHaveValue("https://paypa1.com/login");
  expect(problems).toEqual([]);
});

test("checks a link shared from another app, without the server seeing it", async ({ page }) => {
  await page.goto("/");
  await savedForOffline(page);
  const answer = page.waitForResponse((response) => response.url().endsWith("/share"));
  // What Android does when LinkGuard is chosen from the share menu.
  await page.evaluate(() => {
    const form = document.createElement("form");
    Object.assign(form, { method: "post", action: "/share", enctype: "multipart/form-data" });
    const text = document.createElement("textarea");
    text.name = "text";
    text.value = "Look at this https://paypa1.com/login";
    form.append(text);
    document.body.append(form);
    form.submit();
  });
  expect((await answer).fromServiceWorker()).toBe(true);
  await expect(title(page)).toHaveText("Don’t open this");
  await expect(input(page)).toHaveValue(/paypa1/);
  expect(new URL(page.url()).hash).toBe("");
});

test("offers to be installed, with sharing", async ({ page, request }) => {
  await page.goto("/");
  const link = await page.locator("link[rel=manifest]").getAttribute("href");
  const manifest = await (await request.get(link!)).json();
  expect(manifest.share_target).toMatchObject({ action: "/share", method: "POST" });
  for (const { src } of manifest.icons) expect((await request.get(src)).ok()).toBe(true);
});

test("the browser blocks requests to other sites", async ({ page }) => {
  await page.goto("/");
  const blocked = await page.evaluate(() => fetch("https://example.com/").then(() => false, () => true));
  expect(blocked).toBe(true);
  const response = await page.reload();
  expect(response?.headers()["content-security-policy"]).toContain("default-src 'self'");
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
  await expect(page.getByRole("button", { name: "Check a QR code" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Check", exact: true })).toBeFocused();
  // Past the first two examples.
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

test("nothing moves when a long link or message is pasted", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 660 });
  await page.goto("/");
  const places = async () => [
    await input(page).boundingBox(),
    await page.locator("form").boundingBox(),
    await result(page).evaluate((el) => el.getBoundingClientRect().top),
  ];
  const before = await places();
  for (const text of [LONG_LINK, "One https://bit.ly/3xYz9Qk\nTwo\nThree\nFour", ""]) {
    await input(page).fill(text);
    expect(await places()).toEqual(before);
  }
});

for (const [name, width, height] of [["small phone", 360, 560], ["phone", 390, 660], ["laptop", 1280, 640]] as const) {
  test(`shows the verdict under the input without scrolling on a ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    for (const link of [null, "https://bit.ly/3xYz9Qk", "https://paypa1.com/a/long/enough/path/to/wrap/on/a/phone"]) {
      if (link) await check(page, link);
      await expect(title(page)).toBeInViewport({ ratio: 1 });
      await expect(input(page)).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => scrollY)).toBe(0);
    }
  });
}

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

    for (const link of [null, "https://bit.ly/3xYz9Qk", "https://en.wikipedia.org/wiki/Anglerfish", LONG_LINK, `see ${LONG_LINK} and bit.ly/3xYz9Qk`]) {
      if (link) await check(page, link);
      const problems = await page.evaluate(() => {
        const found: string[] = [];
        if (document.documentElement.scrollWidth > innerWidth) found.push("page scrolls sideways");
        for (const el of document.querySelectorAll("h1,h2,h3,p,li,span,a,button,textarea,section div")) {
          // The row of examples scrolls on its own, by design.
          if (el.closest("[role=group][aria-label^=Examples]") || el.closest(".sr-only")) continue;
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

test("turns the bright areas dark in dark mode", async ({ page }) => {
  const color = (selector: string) =>
    page.locator(selector).first().evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  expect(await color("header")).toBe("rgb(255, 210, 31)");
  await page.emulateMedia({ colorScheme: "dark" });
  expect(await color("header")).toBe("rgb(2, 26, 29)");
  expect(await color("#clicked")).toBe("rgb(43, 18, 16)");
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`has no accessibility problems that axe can find in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme });
    await page.goto("/");
    for (const link of [null, "https://rnicrosoft.com/login", "https://bit.ly/3xYz9Qk", "en.wikipedia.org/wiki/Anglerfish", "example.com"]) {
      if (link) await check(page, link);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => [v.id, v.nodes.map((n) => n.html)])).toEqual([]);
    }
  });
}
