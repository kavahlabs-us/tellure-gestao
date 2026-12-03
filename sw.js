// Tellure Gestão — entrega as fotos e PDFs (/_blob/<id>) a partir do Storage privado do Supabase.
const SUPA = "https://znyyzpjcewzrrwpiozip.supabase.co";
const ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpueXl6cGpjZXd6cnJ3cGlvemlwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4ODcwNjYsImV4cCI6MjExMTQ2MzA2Nn0.5L-svy-iGtt0xY_6XVvwfMplPGxgEGbbhG4jL6fzy8w";
let TOKEN = null;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

async function token() {
  if (TOKEN) return TOKEN;
  const c = await caches.open("tg-auth");
  const r = await c.match("/__token");
  TOKEN = r ? await r.text() : null;
  return TOKEN;
}

self.addEventListener("message", (e) => {
  if (e.data && e.data.tipo === "token") {
    TOKEN = e.data.token || null;
    e.waitUntil(caches.open("tg-auth").then((c) => TOKEN ? c.put("/__token", new Response(TOKEN)) : c.delete("/__token")));
  }
});

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin || !u.pathname.startsWith("/_blob/")) return;
  const id = decodeURIComponent(u.pathname.slice(7));
  e.respondWith((async () => {
    const tk = await token();
    if (!tk) return new Response("Entre no sistema para ver este arquivo.", { status: 401 });
    // vídeo no iPhone/iPad pede pedaços (Range): repassa o pedido e devolve 206 com Content-Range
    const h = { Authorization: `Bearer ${tk}`, apikey: ANON };
    const range = e.request.headers.get("Range");
    if (range) h.Range = range;
    const r = await fetch(`${SUPA}/storage/v1/object/authenticated/arquivos/${encodeURIComponent(id)}`, { headers: h });
    if (!r.ok && r.status !== 206) return new Response("Arquivo não encontrado.", { status: r.status });
    const out = new Headers({ "Content-Type": r.headers.get("Content-Type") || "application/octet-stream", "Cache-Control": "private, max-age=3600", "Accept-Ranges": "bytes" });
    for (const k of ["Content-Range", "Content-Length"]) { const v = r.headers.get(k); if (v) out.set(k, v); }
    return new Response(r.body, { status: r.status === 206 ? 206 : 200, headers: out });
  })());
});
