(() => {
  const $ = id => document.getElementById(id);
  const note = (text, bad) => { $("note").textContent = text; $("note").className = "note" + (bad ? " err" : ""); };
  const here = new URL("./", location.href);
  const lastRead = id => { try { return localStorage.getItem("cnr-last-" + id) || ""; } catch { return ""; } };

  async function render() {
    const books = (await CNRDB.books()).sort((a, b) => (b.saved || 0) - (a.saved || 0));
    const list = $("books");
    list.textContent = "";
    for (const book of books) {
      const folder = "b/" + encodeURIComponent(book.id) + "/";
      const item = document.createElement("li");
      item.className = "book";
      const cover = document.createElement("div");
      cover.className = "cover";
      if (book.cover) cover.style.backgroundImage = `url("${folder}cover")`; else cover.textContent = [...book.title][0] || "書";
      const body = document.createElement("div");
      const h = document.createElement("h2"); h.textContent = book.title;
      const meta = document.createElement("small");
      meta.textContent = `${book.list.length} chapters saved${book.host ? " · from " + book.host : ""}`;
      body.append(h, meta);
      const last = lastRead(book.id);
      const first = book.list[0]?.[0];
      const row = document.createElement("div"); row.className = "row";
      const go = document.createElement("a");
      go.className = "btn primary";
      const resume = last && new URL(last, location.href).href.startsWith(new URL(folder, here).href);
      go.href = resume ? last : (first != null ? `${folder}${first}.html` : "");
      go.textContent = resume ? "Continue" : "Start reading";
      const del = document.createElement("button"); del.type = "button"; del.textContent = "Remove";
      del.onclick = async () => { if (confirm(`Remove \u201c${book.title}\u201d and its saved chapters from this app?`)) { await CNRDB.remove(book.id); render(); } };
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

  $("pick").onclick = () => $("files").click();
  $("files").onchange = async () => {
    let chapters = 0;
    const titles = new Set();
    for (const f of $("files").files) {
      try {
        const pack = JSON.parse(await f.text());
        const r = await CNRDB.add(pack);
        chapters += r.added; titles.add(pack.id);
      } catch (error) { note(`${f.name}: ${error.message === "Unexpected end of JSON input" || error.name === "SyntaxError" ? "not a book file" : error.message}`, true); }
    }
    $("files").value = "";
    if (titles.size) note(`Added ${titles.size} ${titles.size === 1 ? "book" : "books"} (${chapters} new chapters).`);
    await render();
  };

  async function start() {
    if ("serviceWorker" in navigator) {
      try {
        await navigator.serviceWorker.register("sw.js");
        await navigator.serviceWorker.ready;
        $("state").textContent = "Ready \u2014 your saved books open with no connection.";
      } catch { $("state").textContent = "Offline use is not available in this browser."; }
    } else $("state").textContent = "Offline use is not available in this browser.";
    try { if (navigator.storage?.persist && !(await navigator.storage.persisted())) $("keep").hidden = false; } catch { }
    $("keep").onclick = async () => { const ok = await navigator.storage.persist(); note(ok ? "Your browser will keep this app's books." : "Your browser did not agree. Installing the app to the home screen usually helps."); $("keep").hidden = ok; };
    try { await render(); } catch (error) { note("Storage is not available: " + error.message, true); }
  }
  start();
})();
