// Registered only for the chess document. No cache or proxy for external requests.
self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || request.method !== 'GET') return;
  const documentRequest =
    request.mode === 'navigate' && url.pathname === new URL(self.registration.scope).pathname;
  if (!documentRequest && request.destination !== 'worker' && !url.pathname.endsWith('.js')) return;
  event.respondWith(
    fetch(request).then((res) => {
      if (!res.ok || res.redirected) return res;
      const headers = new Headers(res.headers);
      headers.set('Cross-Origin-Embedder-Policy', 'credentialless');
      if (documentRequest) headers.set('Cross-Origin-Opener-Policy', 'same-origin');
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
    }),
  );
});
