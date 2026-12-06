export async function initializePwa() {
  if (!("serviceWorker" in navigator)) return;
  const host = location.hostname.toLowerCase();
  const lovableHost =
    host.endsWith(".lovable.app") ||
    host.endsWith(".gpt-eng.com") ||
    host.endsWith(".gptengineer.run");
  const preview =
    (lovableHost &&
      (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(host.split(".")[0] ?? "") ||
        /^project--.+-dev\./.test(host))) ||
    ["lovableproject.com", "lovableproject-dev.com", "beta.lovable.dev"].some(
      (h) => host === h || host.endsWith(`.${h}`),
    );
  if (
    !import.meta.env.PROD ||
    window.self !== window.top ||
    preview ||
    new URLSearchParams(location.search).get("sw") === "off"
  ) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      registrations
        .filter((r) =>
          [r.active?.scriptURL, r.waiting?.scriptURL, r.installing?.scriptURL].some(
            (u) => u && new URL(u).pathname === "/sw.js",
          ),
        )
        .map((r) => r.unregister()),
    );
    return;
  }
  const { registerSW } = await import("virtual:pwa-register");
  registerSW({
    immediate: true,
    onRegisteredSW: async (_url, registration) => {
      if (!registration) return;
      try {
        const cache = await caches.open(`workbox-runtime-${registration.scope}`);
        if (!(await cache.match(location.pathname))) await cache.add(location.pathname);
      } catch {
        /* Offline first visit cannot be cached. */
      }
    },
  });
}
