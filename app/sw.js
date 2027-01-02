/* copia nel dispositivo: l'app si apre anche senza rete. 7901abb50c cambia a ogni versione; i suoni hanno una loro raccolta, che resta da una versione all'altra: un aggiornamento scarica solo la pagina */
const V = 'otc-app-7901abb50c', FILES = ["./", "manifest.webmanifest", "icona-192.png", "fonts/barlow-condensed-latin-500-normal.woff2", "fonts/barlow-condensed-latin-600-normal.woff2", "fonts/barlow-condensed-latin-700-normal.woff2", "fonts/barlow-latin-400-normal.woff2", "fonts/barlow-latin-500-normal.woff2", "fonts/barlow-latin-600-normal.woff2", "fonts/barlow-latin-700-normal.woff2", "fonts/ibm-plex-mono-latin-400-normal.woff2", "fonts/ibm-plex-mono-latin-500-normal.woff2"], S = 'otc-app/suoni', SUONI = ["suoni/band-0e5a8226.js", "suoni/brush-8438ddb3.js", "suoni/ebass-ac833bd4.js", "suoni/epick-35a4c295.js", "suoni/perc-8a72932a.js", "suoni/piano-spl-4af67da6.js", "suoni/rock-a847c447.js", "suoni/sax-3c4bf30d.js", "suoni/saxt-1663f7fe.js"];
const suoni = () => caches.open(S).then(async c => { for (const f of SUONI) if (!(await c.match(f))) await c.add(f).catch(() => {}); });
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('otc-app-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
/* tutti i suoni, anche quelli non ancora usati, con calma: lo chiede la pagina quando ha finito di aprirsi (mai in activate: fermerebbe l'apertura) */
self.addEventListener('message', e => { if (e.data === 'suoni') e.waitUntil(suoni().then(() => caches.open(S)).then(c => c.keys().then(k => Promise.all(k.filter(r => !SUONI.some(f => r.url.endsWith('/' + f))).map(r => c.delete(r)))))); });
self.addEventListener('fetch', e => {
  const u = e.request.url; if (e.request.method !== 'GET' || !u.startsWith(self.registration.scope)) return;
  if (SUONI.some(f => u.endsWith('/' + f))) { e.respondWith(caches.open(S).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()).catch(() => {}); return n; })))); return; }
  e.respondWith(caches.open(V).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
