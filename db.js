// The app's own storage: books (small records), their chapters (one record each) and covers.
// Shared by the page (app.js) and the service worker (sw.js).
self.CNRDB = (() => {
  let opened = null;
  const open = () => opened || (opened = new Promise((resolve, reject) => {
    const r = indexedDB.open("cnr-app-v1", 1);
    r.onupgradeneeded = () => {
      const db = r.result;
      db.createObjectStore("books", { keyPath: "id" });
      db.createObjectStore("chapters", { keyPath: "key" });
      db.createObjectStore("covers", { keyPath: "id" });
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => { opened = null; reject(r.error); };
  }));
  const done = tx => new Promise((resolve, reject) => { tx.oncomplete = () => resolve(); tx.onerror = tx.onabort = () => reject(tx.error); });
  const get = (req) => new Promise((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); });
  const key = (id, n) => id + "#" + String(n).padStart(8, "0");

  return {
    async books() { const db = await open(); return get(db.transaction("books").objectStore("books").getAll()); },
    async book(id) { const db = await open(); return get(db.transaction("books").objectStore("books").get(id)); },
    async chapter(id, n) { const db = await open(); return get(db.transaction("chapters").objectStore("chapters").get(key(id, n))); },
    async cover(id) { const db = await open(); return get(db.transaction("covers").objectStore("covers").get(id)); },
    async remove(id) {
      const db = await open();
      const tx = db.transaction(["books", "chapters", "covers"], "readwrite");
      tx.objectStore("books").delete(id);
      tx.objectStore("covers").delete(id);
      tx.objectStore("chapters").delete(IDBKeyRange.bound(id + "#", id + "#￿"));
      return done(tx);
    },
    // A saved pack: its chapters replace those with the same number; others already saved stay.
    async add(pack) {
      if (!pack || pack.format !== "cnr-book" || !pack.id || !Array.isArray(pack.chapters) || !pack.chapters.length) throw new Error("Not a Novel Reader book file");
      const db = await open();
      const old = await get(db.transaction("books").objectStore("books").get(pack.id));
      const list = new Map((old?.list || []).map(([n, t]) => [n, t]));
      const tx = db.transaction(["books", "chapters", "covers"], "readwrite");
      const store = tx.objectStore("chapters");
      for (const c of pack.chapters) {
        if (!Number.isInteger(c.n) || !Array.isArray(c.paragraphs)) continue;
        store.put({ key: key(pack.id, c.n), id: pack.id, n: c.n, title: String(c.title || ""), paragraphs: c.paragraphs.map(String) });
        list.set(c.n, String(c.title || ""));
      }
      tx.objectStore("books").put({
        id: pack.id, title: String(pack.title || "Untitled"), host: String(pack.host || ""), source: String(pack.source || ""),
        saved: pack.saved || Date.now(), list: [...list].sort((a, b) => a[0] - b[0]), cover: !!(pack.cover || old?.cover)
      });
      if (pack.cover) tx.objectStore("covers").put({ id: pack.id, data: pack.cover });
      await done(tx);
      return { id: pack.id, added: pack.chapters.length, total: list.size };
    }
  };
})();
