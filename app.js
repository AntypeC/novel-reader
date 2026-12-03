(() => {
  const $ = id => document.getElementById(id);
  const app = window.__cnrApp;
  const note = (text, bad) => { $("note").textContent = text; $("note").className = "note" + (bad ? " err" : ""); };
  const esc = s => String(s);

  let saved = {};

  async function render() {
    const books = (await CNRDB.books()).sort((a, b) => (b.saved || 0) - (a.saved || 0));
    const list = $("books");
    list.textContent = "";
    for (const book of books) {
      const folder = new URL("b/" + encodeURIComponent(book.id) + "/", app.base).href;
      const last = saved[folder];
      const first = book.list[0]?.[0];
      const item = document.createElement("li");
      item.className = "book";
      const cover = document.createElement("div");
      cover.className = "cover";
      if (book.cover) cover.style.backgroundImage = `url("b/${encodeURIComponent(book.id)}/cover")`; else cover.textContent = [...book.title][0] || "書";
      const body = document.createElement("div");
      const h = document.createElement("h2"); h.textContent = book.title;
      const meta = document.createElement("small");
      meta.textContent = `${book.list.length} chapters saved${book.host ? " · from " + book.host : ""}`;
      body.append(h, meta);
      if (last?.title) { const s = document.createElement("small"); s.textContent = `Last read: ${last.title}${last.percent ? " · " + last.percent + "%" : ""}`; body.append(s); }
      const row = document.createElement("div"); row.className = "row";
      const go = document.createElement("a");
      go.className = "btn primary";
      const target = last?.url && last.url.startsWith(folder) ? last.url : (first != null ? `b/${encodeURIComponent(book.id)}/${first}.html` : "");
      go.href = target; go.textContent = last ? "Continue" : "Start reading";
      const del = document.createElement("button"); del.type = "button"; del.textContent = "Remove";
      del.onclick = async () => { if (confirm(`Remove “${book.title}” and its saved chapters from this app?`)) { await CNRDB.remove(book.id); render(); } };
      row.append(go, del);
      body.append(row);
      item.append(cover, body);
      list.append(item);
    }
    $("empty").hidden = books.length > 0;
    estimate();
  }

  async function estimate() {
    try {
      const e = await navigator.storage.estimate();
      const mb = n => (n / 1048576 >= 10 ? Math.round(n / 1048576) : (n / 1048576).toFixed(1)) + " MB";
      $("space").textContent = `Using ${mb(e.usage)} of about ${mb(e.quota)} available to this app.`;
    } catch { $("space").textContent = ""; }
  }

  // Adds each piece; the ones that went in are returned. A book may arrive in several pieces.
  async function addPacks(packs, from) {
    let chapters = 0;
    const added = [], titles = new Set();
    for (const pack of packs) {
      try { const r = await CNRDB.add(pack); chapters += r.added; added.push(pack); titles.add(pack.id); } catch (error) { note(`${pack?.title || "A file"}: ${error.message}`, true); }
    }
    if (added.length) note(`Added ${titles.size} ${titles.size === 1 ? "book" : "books"} (${chapters} chapters)${from ? " from Tampermonkey" : ""}.`);
    await render();
    return added;
  }

  $("pick").onclick = () => $("files").click();
  $("files").onchange = async () => {
    const packs = [];
    for (const f of $("files").files) { try { packs.push(JSON.parse(await f.text())); } catch { note(`${f.name} is not a book file.`, true); } }
    $("files").value = "";
    if (packs.length) await addPacks(packs, false);
  };

  let picking = false;
  async function pickUp() {
    if (picking) return; picking = true;
    try { await pickUp2(); } finally { picking = false; }
  }
  async function pickUp2() {
    if (!(await app.ready)) return;
    const waiting = await app.outbox();
    if (!waiting.length) return;
    const added = await addPacks(waiting, true);
    if (added.length) await app.clearOutbox(added.map(p => p.oid || p.id));
  }

  async function start() {
    app.progress().then(p => { saved = p || {}; if (Object.keys(saved).length) render(); });
    if ("serviceWorker" in navigator) {
      try {
        await navigator.serviceWorker.register("sw.js");
        await navigator.serviceWorker.ready;
        $("state").textContent = "Ready — your saved books open with no connection.";
      } catch { $("state").textContent = "Offline use is not available in this browser."; }
    } else $("state").textContent = "Offline use is not available in this browser.";
    try { if (navigator.storage?.persist && !(await navigator.storage.persisted())) $("keep").hidden = false; } catch { }
    $("keep").onclick = async () => { const ok = await navigator.storage.persist(); note(ok ? "Your browser will keep this app's books." : "Your browser did not agree. Installing the app to the home screen usually helps.", !ok); $("keep").hidden = ok; };
    try { await render(); } catch (error) { note("Storage is not available: " + error.message, true); }
    pickUp();
    addEventListener("cnr-bridge", pickUp);
  }
  start();
})();
