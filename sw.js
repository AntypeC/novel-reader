// Service worker: keeps the app and the saved books working with no connection.
// Saved chapters are not files on a server: this worker writes each chapter page from the app's storage.
importScripts("db.js");
const BUILD = "c754149441";
const CACHE = "cnr-shell-" + BUILD;
const SHELL = ["./", "index.html", "app.js", "db.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-180.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })));
  }).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("cnr-shell-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const html = (body, status = 200) => new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
const NUM = /第\s*[\d零〇一二三四五六七八九十百千萬万兩两]+\s*[章節节回]/;

const STYLE = `<style>:root{color-scheme:light dark}body{margin:0;background:#fff;color:#1a1a1a;font:19px/1.85 "Noto Serif TC","Songti TC",serif}@media(prefers-color-scheme:dark){body{background:#15181c;color:#d8dade}a{color:#8fb4ff}}main{max-width:38em;margin:0 auto;padding:1.2em 1.1em 2em}h1{font-size:1.25em;line-height:1.4;margin:.4em 0 1em}p{margin:0 0 1em;text-indent:2em}nav{display:flex;gap:.6em;flex-wrap:wrap;justify-content:center;max-width:38em;margin:0 auto;padding:0 1em 3em;font:16px system-ui,sans-serif}nav a{padding:.55em 1.1em;border:1px solid #8886;border-radius:999px;text-decoration:none;color:inherit}nav a[rel]{border-color:#6b9bff}ul{padding-left:1.2em;font-size:.95em;line-height:2}</style>`;

function page(head, body, kind = "book") {
  return `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="cnr-app" content="${kind}"><meta name="theme-color" content="#1d2530"><link rel="manifest" href="../../manifest.webmanifest"><link rel="apple-touch-icon" href="../../icon-180.png">${head}</head><body>${body}</body></html>`;
}

async function chapterPage(id, n) {
  const [book, chapter] = await Promise.all([CNRDB.book(id), CNRDB.chapter(id, n)]);
  if (!book || !chapter) return html("<!doctype html><meta charset=utf-8><p>This chapter is not saved in the app.</p>", 404);
  const at = book.list.findIndex(([m]) => m === n);
  const prev = book.list[at - 1], next = book.list[at + 1];
  const head = `<title>${esc(chapter.title)} - ${esc(book.title)}</title><meta property="og:novel:book_name" content="${esc(book.title)}">${book.cover ? '<meta property="og:image" content="cover">' : ""}${STYLE}`;
  const body = `<main id="content"><h1>${esc(chapter.title)}</h1>${chapter.paragraphs.map(p => `<p>${esc(p)}</p>`).join("")}</main><nav>${prev ? `<a rel="prev" href="${prev[0]}.html">上一章</a>` : ""}<a href="dir">目錄</a><a href="../../">書架</a>${next ? `<a rel="next" href="${next[0]}.html">下一章</a>` : ""}</nav><script>try{localStorage.setItem("cnr-last-"+${JSON.stringify(id)},location.pathname)}catch(e){}</script>`;
  return html(page(head, body));
}

async function directoryPage(id) {
  const book = await CNRDB.book(id);
  if (!book) return html("<!doctype html><meta charset=utf-8><p>This book is not saved in the app.</p>", 404);
  // A chapter whose title has no number would not be listed by the reader's contents; the number it was saved at stands in.
  const links = book.list.map(([n, t]) => `<li><a href="${n}.html">${esc(NUM.test(t) ? t : "第" + Math.max(1, Math.round(n / 100)) + "章 " + t)}</a></li>`).join("");
  const head = `<title>${esc(book.title)} 章節列表</title><meta property="og:novel:book_name" content="${esc(book.title)}">${STYLE}`;
  return html(page(head, `<main><h1>${esc(book.title)} 章節列表</h1><ul>${links}</ul></main><nav><a href="../../">書架</a></nav>`, "dir"));
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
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
  // The page's own files: the newest copy when there is a connection, the saved copy when there is not.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = rel === "" ? "./" : rel;
    const saved = await cache.match(key, { ignoreSearch: true });
    try {
      const fresh = await Promise.race([fetch(request), new Promise((_, no) => setTimeout(() => no(new Error("slow")), saved ? 3500 : 20000))]);
      if (fresh.ok && SHELL.includes(key)) cache.put(key, fresh.clone());
      return fresh;
    } catch (error) {
      if (saved) return saved;
      throw error;
    }
  })());
});
