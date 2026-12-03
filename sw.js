// Service worker: keeps the app and the saved books working with no connection.
// Saved chapters are not files on a server: this worker writes each chapter page from the app's storage.
importScripts("db.js");
const BUILD = "7908af03fc";
const CACHE = "cnr-shell-" + BUILD;
// The two libraries the script asks Tampermonkey to load; the app keeps its own copy after the first visit.
const LIBS = ["https://cdn.jsdelivr.net/npm/opencc-js@1.0.5/dist/umd/full.js", "https://cdn.jsdelivr.net/npm/pinyin-pro@3.26.0/dist/index.js"];
const SHELL = ["./", "index.html", "app.js", "db.js", "gm.js", "appmode.js", "reader.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-180.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })));
    // Best effort: without them the reader still works, only script conversion and audio matching by sound are weaker.
    await Promise.allSettled(LIBS.map(async u => { const r = await fetch(u, { mode: "no-cors" }); await c.put(u, r); }));
  }).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("cnr-shell-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const html = (body, status = 200) => new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
const NUM = /第\s*[\d零〇一二三四五六七八九十百千萬万兩两]+\s*[章節节回]/;

function page(head, body, scripts = "") {
  return `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="cnr-app" content="1"><meta name="theme-color" content="#1d2530"><link rel="manifest" href="../../manifest.webmanifest"><link rel="apple-touch-icon" href="../../icon-180.png">${head}</head><body>${body}${scripts}</body></html>`;
}

async function chapterPage(id, n) {
  const [book, chapter] = await Promise.all([CNRDB.book(id), CNRDB.chapter(id, n)]);
  if (!book || !chapter) return html("<!doctype html><meta charset=utf-8><p>This chapter is not saved in the app.</p>", 404);
  const at = book.list.findIndex(([m]) => m === n);
  const prev = book.list[at - 1], next = book.list[at + 1];
  const head = `<title>${esc(chapter.title)} - ${esc(book.title)}</title><meta property="og:novel:book_name" content="${esc(book.title)}">${book.cover ? '<meta property="og:image" content="cover">' : ""}<style>body{margin:0;background:#fff;color:#111;font:18px/1.8 serif}#content{max-width:40em;margin:auto;padding:1em}</style>`;
  const body = `<div id="content"><h1>${esc(chapter.title)}</h1>${chapter.paragraphs.map(p => `<p>${esc(p)}</p>`).join("")}</div><div>${prev ? `<a rel="prev" href="${prev[0]}.html">上一章</a> ` : ""}<a href="dir">目錄</a>${next ? ` <a rel="next" href="${next[0]}.html">下一章</a>` : ""}</div>`;
  return html(page(head, body, '<script src="https://cdn.jsdelivr.net/npm/opencc-js@1.0.5/dist/umd/full.js"></script><script src="https://cdn.jsdelivr.net/npm/pinyin-pro@3.26.0/dist/index.js"></script><script src="../../gm.js"></script><script src="../../reader.js"></script><script src="../../appmode.js"></script>'));
}

async function directoryPage(id) {
  const book = await CNRDB.book(id);
  if (!book) return html("<!doctype html><meta charset=utf-8><p>This book is not saved in the app.</p>", 404);
  // A chapter whose title has no number would not be listed by the reader's contents; the number it was saved at stands in.
  const links = book.list.map(([n, t]) => `<li><a href="${n}.html">${esc(NUM.test(t) ? t : "第" + Math.max(1, Math.round(n / 100)) + "章 " + t)}</a></li>`).join("");
  const head = `<title>${esc(book.title)} 章節列表</title><meta property="og:novel:book_name" content="${esc(book.title)}">`;
  return html(page(head, `<h1>${esc(book.title)} 章節列表</h1><ul>${links}</ul>`));
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (LIBS.includes(request.url)) {
    return event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(request.url);
      if (hit) return hit;
      const r = await fetch(request);
      cache.put(request.url, r.clone()).catch(() => {});
      return r;
    })());
  }
  if (url.origin !== location.origin) return;
  const scope = new URL(self.registration.scope).pathname;
  if (!url.pathname.startsWith(scope)) return;
  const rel = url.pathname.slice(scope.length);
  let m;
  if ((m = rel.match(/^b\/([^/]+)\/(\d+)\.html$/))) return event.respondWith(chapterPage(decodeURIComponent(m[1]), +m[2]).catch(e => html("Could not open storage: " + esc(e.message), 500)));
  if ((m = rel.match(/^b\/([^/]+)\/(?:dir)?$/))) return event.respondWith(directoryPage(decodeURIComponent(m[1])).catch(e => html("Could not open storage: " + esc(e.message), 500)));
  if ((m = rel.match(/^b\/([^/]+)\/cover$/))) {
    return event.respondWith((async () => {
      const c = await CNRDB.cover(decodeURIComponent(m[1]));
      if (!c) return new Response("", { status: 404 });
      return fetch(c.data);
    })());
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = rel === "" ? "./" : rel;
    const hit = await cache.match(key, { ignoreSearch: true });
    // Saved copy first, so the app opens at once with no connection; a newer copy is fetched for next time.
    const fresh = fetch(request).then(r => { if (r.ok && SHELL.includes(key)) cache.put(key, r.clone()); return r; });
    if (hit) { event.waitUntil(fresh.catch(() => {})); return hit; }
    return fresh;
  })());
});
