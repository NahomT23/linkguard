import { loadChecker } from "./checker";

/**
 * Loads everything a check needs, then asks the service worker (public/sw.js)
 * to keep it, so that the site opens and works with no connection.
 */
export async function prepareOffline(): Promise<void> {
  await loadChecker();
  // The service worker would serve old files while the site is being edited.
  if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

  await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
  const { active } = await navigator.serviceWorker.ready;
  await document.fonts.ready;
  const files = performance.getEntriesByType("resource").map((entry) => entry.name);
  active?.postMessage({ type: "keep", files });
}

const SHARED = "#shared=";

/** Takes the text that another app shared, and removes it from the address. */
export function takeSharedText(): string | undefined {
  const { hash } = window.location;
  if (!hash.startsWith(SHARED)) return undefined;
  window.history.replaceState(null, "", "/");
  try {
    return decodeURIComponent(hash.slice(SHARED.length));
  } catch {
    return undefined;
  }
}
