// What Tampermonkey normally provides to the reader, supplied by the web page instead.
// Values live in this website's storage. Requests to other websites go through the Tampermonkey copy of the
// script when this page is open in a browser that has it; the installed app alone cannot make them.
(() => {
  const base = new URL("./", document.currentScript.src).href;
  const P = "cnr-gm:";
  const watchers = new Map();
  const app = window.__cnrApp = { base, bridge: false, exit() { location.href = base; } };

  const read = (name, fallback) => { try { const v = localStorage.getItem(P + name); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } };
  window.GM_getValue = read;
  window.GM_setValue = (name, value) => {
    const old = read(name, undefined);
    try { value === undefined ? localStorage.removeItem(P + name) : localStorage.setItem(P + name, JSON.stringify(value)); } catch (error) { console.warn("[Novel Reader] storage is full", error); return; }
    for (const f of watchers.get(name) || []) { try { f(name, old, value, false); } catch (e) { console.error(e); } }
  };
  window.GM_addValueChangeListener = (name, f) => { (watchers.get(name) || watchers.set(name, []).get(name)).push(f); return name; };
  addEventListener("storage", e => {
    if (!e.key?.startsWith(P)) return;
    const name = e.key.slice(P.length);
    for (const f of watchers.get(name) || []) { try { f(name, e.oldValue === null ? undefined : JSON.parse(e.oldValue), e.newValue === null ? undefined : JSON.parse(e.newValue), true); } catch (err) { console.error(err); } }
  });

  // ----- the Tampermonkey side -----
  let seq = 0;
  const calls = new Map();
  addEventListener("message", e => {
    const m = e.data;
    if (e.source !== window || !m || m.cnrApp !== 1 || m.dir !== "res") return;
    if (m.event === "ready" || m.event === "hello") { app.bridge = true; app.version = m.version || ""; dispatchEvent(new Event("cnr-bridge")); if (m.event === "ready") return; }
    calls.get(m.id)?.(m);
  });
  const ask = (op, extra = {}, listener) => {
    const id = ++seq;
    calls.set(id, listener);
    window.postMessage({ cnrApp: 1, dir: "req", id, op, ...extra }, "*");
    return id;
  };
  const once = (op, extra) => new Promise(resolve => { const id = ask(op, extra, m => { calls.delete(id); resolve(m); }); });
  // Ready when Tampermonkey answers; stays false when it is not there.
  app.ready = (async () => {
    for (let i = 0; i < 8 && !app.bridge; i++) {
      await Promise.race([once("hello"), new Promise(r => setTimeout(r, 350))]);
    }
    return app.bridge;
  })();
  app.outbox = async () => { if (!(await app.ready)) return []; try { return JSON.parse((await once("outbox")).text || "[]"); } catch { return []; } };
  app.clearOutbox = ids => once("outbox-clear", { ids });

  // ----- requests -----
  const headersText = h => { let s = ""; h.forEach((v, k) => { s += k + ": " + v + "\r\n"; }); return s; };
  window.GM_xmlhttpRequest = d => {
    const kind = d.responseType || "text";
    const finish = (event, r) => {
      const out = { status: r.status || 0, statusText: r.statusText || "", responseHeaders: r.responseHeaders || "", finalUrl: r.finalUrl || d.url };
      if (kind === "text" || kind === "") out.responseText = r.responseText ?? "";
      else if (kind === "blob") out.response = r.response instanceof Blob ? r.response : new Blob([r.response || new ArrayBuffer(0)], { type: /content-type:\s*([^\r\n;]+)/i.exec(out.responseHeaders)?.[1] || "" });
      else out.response = r.response ?? new ArrayBuffer(0);
      d["on" + event]?.(out);
    };
    let id = 0, controller = null, stopped = false;
    const same = (() => { try { return new URL(d.url, location.href).origin === location.origin; } catch { return false; } })();
    if (same) {
      controller = new AbortController();
      const timer = d.timeout ? setTimeout(() => { stopped = true; controller.abort(); d.ontimeout?.({}); }, d.timeout) : 0;
      fetch(d.url, { method: d.method || "GET", headers: d.headers || {}, body: d.data, signal: controller.signal }).then(async res => {
        const body = kind === "text" || kind === "" ? { responseText: await res.text() } : { response: kind === "blob" ? await res.blob() : await res.arrayBuffer() };
        clearTimeout(timer);
        if (!stopped) finish("load", { ...body, status: res.status, statusText: res.statusText, responseHeaders: headersText(res.headers), finalUrl: res.url });
      }).catch(() => { clearTimeout(timer); if (!stopped) d.onerror?.({ error: "Network error" }); });
    } else {
      (async () => {
        if (!(await app.ready)) { if (!stopped) d.onerror?.({ error: "Needs Tampermonkey: open this page in a browser that has it" }); return; }
        if (stopped) return;
        id = ask("xhr", {
          details: { method: d.method || "GET", url: d.url, headers: d.headers || {}, data: d.data, timeout: d.timeout || 60000, responseType: kind === "blob" ? "blob" : kind }
        }, m => {
          if (m.event === "load" || m.event === "error" || m.event === "timeout" || m.event === "abort") { calls.delete(id); finish(m.event, { ...m, response: m.response }); }
        });
      })();
    }
    return { abort() { stopped = true; controller?.abort(); if (id) window.postMessage({ cnrApp: 1, dir: "req", id, op: "abort" }, "*"); d.onabort?.({}); } };
  };
})();
