// Lets LinkGuard open with no connection, and receives links shared from other
// apps. It never stores or sends a link that somebody checks.

const CACHE = "linkguard";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// The page sends the files it has just loaded. See lib/offline.ts.
self.addEventListener("message", (event) => {
  if (event.data?.type === "keep") event.waitUntil(keep(event.data.files));
});

const isSiteFile = (url) =>
  url.origin === self.location.origin &&
  (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icon"));

async function keep(files) {
  const wanted = new Set(files.filter((file) => isSiteFile(new URL(file))));
  const cache = await caches.open(CACHE);
  const kept = new Set((await cache.keys()).map((request) => request.url));

  const missing = [...wanted].filter((file) => !kept.has(file));
  // The page is saved last, so it is never saved without its files.
  await cache.addAll(missing);
  await cache.add(new Request("/", { cache: "reload" }));

  // Drop files from older versions of the site.
  const home = new URL("/", self.location.origin).href;
  for (const url of kept) {
    if (url !== home && !wanted.has(url)) await cache.delete(url);
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.method === "POST" && url.pathname === "/share") {
    event.respondWith(openShared(request));
  } else if (request.method !== "GET") {
    return;
  } else if (request.mode === "navigate" && url.pathname === "/") {
    // Newest page first, and the saved one only when there is no connection.
    event.respondWith(fetch(request).catch(async () => (await caches.match("/")) ?? Response.error()));
  } else if (isSiteFile(url)) {
    event.respondWith(caches.match(request).then((saved) => saved ?? fetch(request)));
  }
});

/** Passes the text to the page after "#", which browsers never send to a server. */
async function openShared(request) {
  const form = await request.formData();
  const text = ["title", "text", "url"]
    .map((name) => form.get(name))
    .filter((value) => typeof value === "string" && value)
    .join("\n");
  return Response.redirect(`/#shared=${encodeURIComponent(text)}`, 303);
}
