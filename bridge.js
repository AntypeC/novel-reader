// The library page's line to the Tampermonkey script: chapters waiting in its outbox, and reading progress.
// Without Tampermonkey on this page nothing answers, and the page works from its own storage alone.
(() => {
  const base = new URL("./", document.currentScript.src).href;
  const app = window.__cnrApp = { base, bridge: false };
  let seq = 0;
  const calls = new Map();
  addEventListener("message", e => {
    const m = e.data;
    if (e.source !== window || !m || m.cnrApp !== 1 || m.dir !== "res") return;
    if (m.event === "ready" || m.event === "hello") { app.bridge = true; dispatchEvent(new Event("cnr-bridge")); if (m.event === "ready") return; }
    calls.get(m.id)?.(m);
  });
  const once = (op, extra = {}) => new Promise(resolve => {
    const id = ++seq;
    calls.set(id, m => { calls.delete(id); resolve(m); });
    window.postMessage({ cnrApp: 1, dir: "req", id, op, ...extra }, "*");
  });
  app.ready = (async () => {
    for (let i = 0; i < 8 && !app.bridge; i++) await Promise.race([once("hello"), new Promise(r => setTimeout(r, 350))]);
    return app.bridge;
  })();
  const json = async op => { if (!(await app.ready)) return null; try { return JSON.parse((await once(op)).text || "null"); } catch { return null; } };
  app.outbox = async () => (await json("outbox")) || [];
  app.progress = async () => { const raw = await json("progress"); try { return typeof raw === "string" ? JSON.parse(raw) : raw || {}; } catch { return {}; } };
  app.clearOutbox = ids => once("outbox-clear", { ids });
})();
