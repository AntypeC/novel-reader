// ==UserScript==
// @name         Chinese Novel Reader + Edge TTS
// @namespace    local.novelreader
// @version      3.1.0
// @description  Continuous novel reader with dialogue grouping, adjustable gaps and TTS prefetch
// @match        https://*.github.io/novel-reader/*
// @match        *://*.ixdzs.tw/*
// @match        *://*.ixdzs8.com/*
// @match        *://*.twkan.com/*
// @match        *://*.czbooks.net/*
// @match        *://*.69shuba.com/*
// @match        *://*.69shuba.cx/*
// @match        *://*.69xinshu.com/*
// @match        *://*.uukanshu.com/*
// @match        *://*.uukanshu.net/*
// @match        *://*.uuks.org/*
// @match        *://*.99csw.com/*
// @match        *://*.hjwzw.com/*
// @match        *://*.ttkan.co/*
// @match        *://*.zhys.tw/*
// @match        *://*.novel543.com/*
// @match        *://*.hetubook.com/*
// @match        *://*.esjzone.cc/*
// @match        *://*.biquges123.com/*
// @match        *://*.xbiquge.so/*
// @match        *://*.xbiquge.la/*
// @match        *://*.shuquge.com/*
// @match        *://*.biqukan.com/*
// @match        *://*.23qb.com/*
// @match        *://*.x23qb.com/*
// @match        *://*.shuhaige.net/*
// @match        *://*.81zw.com/*
// @match        *://*.qb5.tw/*
// @match        *://*.piaotia.com/*
// @match        *://*.ptwxz.com/*
// @match        *://*.kanunu8.com/*
// @match        *://*.wenku8.net/*
// @match        *://*.linovelib.com/*
// @match        *://*.sfacg.com/*
// @match        https://www.bilibili.com/video/*
// @grant        GM_info
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @connect      self
// @connect      ixdzs.tw
// @connect      ixdzs8.com
// @connect      twkan.com
// @connect      czbooks.net
// @connect      69shuba.com
// @connect      69shuba.cx
// @connect      69xinshu.com
// @connect      uukanshu.com
// @connect      uukanshu.net
// @connect      uuks.org
// @connect      99csw.com
// @connect      hjwzw.com
// @connect      ttkan.co
// @connect      zhys.tw
// @connect      novel543.com
// @connect      hetubook.com
// @connect      esjzone.cc
// @connect      biquges123.com
// @connect      xbiquge.so
// @connect      xbiquge.la
// @connect      shuquge.com
// @connect      biqukan.com
// @connect      23qb.com
// @connect      x23qb.com
// @connect      shuhaige.net
// @connect      81zw.com
// @connect      qb5.tw
// @connect      piaotia.com
// @connect      ptwxz.com
// @connect      kanunu8.com
// @connect      wenku8.net
// @connect      linovelib.com
// @connect      sfacg.com
// @connect      bilibili.com
// @connect      bilivideo.com
// @connect      bilivideo.cn
// @connect      akamaized.net
// @connect      szbdyd.com
// @connect      api.bilibili.com
// @connect      hdslb.com
// @connect      aisubtitle.hdslb.com
// @connect      *.hdslb.com
// @require      https://cdn.jsdelivr.net/npm/opencc-js@1.0.5/dist/umd/full.js
// @require      https://cdn.jsdelivr.net/npm/pinyin-pro@3.26.0/dist/index.js
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      127.0.0.1
// @connect      www.mdbg.net
// @connect      www.moedict.tw
// @connect      en.wikipedia.org
// @connect      translate.googleapis.com
// @connect      zh.wikipedia.org
// @connect      upload.wikimedia.org
// @run-at       document-idle
// ==/UserScript==
(() => {
    "use strict";

    if (document.getElementById("cnr-launch")) return;
    const BS = "cnr-bili-sync-v4";
    if(location.hostname === "www.bilibili.com"){biliBridge();return;}
    if(appBridgeRun())return;

    const KEY = "cnr-settings-v1";
    const TTS_URL = "http://127.0.0.1:8765/tts";
    const alignedBoundaries = new WeakMap();
    const MELO_URL = "http://127.0.0.1:8766/tts";

    const defaults = {
        orientation: "horizontal", verticalSpacing: 1.8, horizontalParagraphSpacing: 0.9, verticalParagraphSpacing: 0.7, verticalTop: 60, verticalBottom: 80, themePreset: "custom",
        dictionaryEnabled: true, dictionaryAlt: true, dictionarySelection: true,
        dictionaryChinese: true, dictionaryEnglish: true, dictionaryPinyin: true,
        dictionaryAlternatives: true, dictionaryGoogle: true,
        dictionarySize: 15, dictionaryWidth: 360,
        dictionaryBackground: '#24272e', dictionaryForeground: '#eeeeee',
        highlightMode: "word",
        highlightStyle: "borderless", passageRatio: "auto",
        highlightColor: "#ffe4ae",
        classicHighlightColor: "#6496ff",
        cursorHighlightColor: "#6496ff",
        font: "serif",
        size: 28,
        line: 2,
        width: 1050,
        background: "#000000",
        foreground: "#e8e8e8",
        autoLoad: true,
        voice: "zh-CN-YunxiNeural",
        ttsEngine: "auto",
        speed: 1,
        gap: 100,
        grouping: "dialogue",
        letterSpacing: 0,
        textShadow: 45,
        textGlow: 50,
        textOutline: 0,
        overlayMode: "none",
        overlayOpacity: 65,
        overlayBlur: 0,
        removeLines: "",
        replaceRules: "",
        showClock: false, shortcutBindings: {}, fullscreenPinch: true, reverseVerticalArrows: true,
        annotationStyle:"dotted", annotationOpacity:35, annotationDottedOpacity:85, annotationSolidOpacity:75, annotationHighlightOpacity:35, uiLanguage: "en", showStatus: true, touchPageSwipe: true, wheelPageSwipe: true, gestureThreshold: 65, gestureActivation: 5, gestureResistance: 100, gestureCommit: 50, gestureRelease: 250,
        showChapterETA: false, animateOrientation: true, navigation: "continuous", pageMargin: 40, horizontalPageTop: -1, horizontalPageBottom: -1, horizontalPageSide: -1, horizontalPageGutter: -1, verticalPageTop: -1, verticalPageBottom: -1, verticalPageSide: -1, verticalPageGutter: -1, pageAnimation: "slide", pageAnimationDuration: 450, pageCurlShadow: 35, pageArrangement: "single", centeredPageWidth: 70, showPageNumber: true, showPageNavigator: true, showSpreadDivider: true, autoPageTurn: true,
        clockCorner: "tr", clockSize: 17, clockOpacity: 45,
        cinematicZoom: true, zoomIntensity: 20, zoomCurve: "linear", installedFonts: [],
        textCurve: 0, activeScale: 110, inactiveBrightness: 100, distanceFade: 100, activeBrightness: 100, imageSettings: {},
        aiBackground: false,
        aiPrefetch: true,
        textLayout: "classic", chapterTitlePosition: "left",
        sentenceClick: "play", volume: 100, muted: false, repeatSentence: 1,
        scriptConvert: "off", dim: 0, warmth: 0, focusMode: false, paragraphIndent: true, justifyText: false,
        resumePosition: true, pinControls: false, playerExpanded: false, showPinyinLine: false,
        autoScrollSpeed: 40, autoPageSeconds: 20, tapZones: true, panelStyle: "glass", glassOpacity: 62, progressLine: true, railCollapsed: false, floatingButtons: true, selectionToolbar: "icons",
        biliURL: "", biliConfidence: 75, biliRange: 500, biliReorder: true, biliPinyin: true, biliOffsetMs: 0, biliGranularity: "sentence",
    };


    // =====================================
    // Defaults that suit the device
    // =====================================
    // A phone and a desktop want different starting points: a 28 px line is generous on a monitor and
    // far too big on a 390 px screen, and where a mouse can click a sentence once to play it, a finger
    // that scrolls and selects needs a double tap. Only the starting point differs; every value is
    // still an ordinary setting.
    const DEVICE = (() => {
        const touch = matchMedia("(pointer: coarse)").matches || (navigator.maxTouchPoints > 0 && !matchMedia("(pointer: fine)").matches);
        const shortSide = Math.min(screen.width || innerWidth, screen.height || innerHeight, innerWidth, innerHeight || 9999);
        return touch ? (Math.min(screen.width, screen.height) < 600 || shortSide < 600 ? "phone" : "tablet") : "desktop";
    })();
    // What each kind of device starts with, and the desktop value it replaces if still unchanged.
    const DEVICE_START = {
        phone: {
            size: 19, line: 1.9, sentenceClick: "double", pageMargin: 18,
            horizontalPageTop: 28, horizontalPageBottom: 28, horizontalPageSide: 18, horizontalPageGutter: 68,
            verticalPageTop: 40, verticalPageBottom: 56, verticalPageSide: 18, verticalPageGutter: 68
        },
        tablet: {
            size: 24, line: 1.95, sentenceClick: "double", pageMargin: 28,
            horizontalPageTop: 34, horizontalPageBottom: 34, horizontalPageSide: 28, horizontalPageGutter: 88,
            verticalPageTop: 50, verticalPageBottom: 66, verticalPageSide: 28, verticalPageGutter: 88
        }
    };
    const DESKTOP_START = {
        size: 28, line: 2, sentenceClick: "play", pageMargin: 40,
        horizontalPageTop: 40, horizontalPageBottom: 40, horizontalPageSide: 40, horizontalPageGutter: 112,
        verticalPageTop: 60, verticalPageBottom: 80, verticalPageSide: 40, verticalPageGutter: 112
    };
    Object.assign(defaults, DEVICE_START[DEVICE] || {});
    // Numbers that were left unresolved (-1) resolve from pageMargin later, so they follow the device too.
    if (DEVICE_START[DEVICE]) for (const key of Object.keys(DEVICE_START[DEVICE])) if (/Page(Top|Bottom|Side|Gutter)$/.test(key)) defaults[key] = DEVICE_START[DEVICE][key];

    // Saved settings from before this: change a value only if it still holds the desktop default.
    function adaptToDevice(settings) {
        const start = DEVICE_START[DEVICE];
        if (settings.deviceStart === DEVICE) return;
        if (start && !settings.deviceStart) {
            for (const [key, value] of Object.entries(start)) if (settings[key] === DESKTOP_START[key]) settings[key] = value;
        }
        settings.deviceStart = DEVICE;
    }

    let cfg;
    try {
        cfg = {
            ...defaults,
            ...JSON.parse(localStorage.getItem(KEY) || "{}")
        };
    } catch {
        cfg = { ...defaults };
    }

    function resolvePageMargins() {
        for (const orientation of ['horizontal','vertical']) {
            const legacy = {Top: orientation==='vertical'?cfg.verticalTop:cfg.pageMargin,
                Bottom: orientation==='vertical'?cfg.verticalBottom:cfg.pageMargin,
                Side: cfg.pageMargin, Gutter: 2*cfg.pageMargin+32};
            for (const [part,value] of Object.entries(legacy)) {
                const key=orientation+'Page'+part;
                if (!Number.isFinite(cfg[key]) || cfg[key]<0) cfg[key]=value;
            }
        }
    }
    adaptToDevice(cfg);
    resolvePageMargins();

    if (cfg.pageAnimation === 'realistic-hq') cfg.pageAnimation = 'realistic';
    else if (cfg.pageAnimation === 'realistic' && !cfg.canvasCurlMigration) cfg.pageAnimation = 'curl';
    cfg.canvasCurlMigration = true;
    try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch {}

    // The original blue is preserved exactly: hover (100,150,255), border (90,145,230).
    // Every palette entry uses the same 0.18 hover / 0.30 border opacity.
    const hoverHighlightPalette = [
        ["#6496ff", "#5a91e6"], // Original blue
        ["#a078eb", "#946ed6"], // Purple
        ["#e67b9d", "#d46f90"], // Rose
        ["#d8a35c", "#c69453"], // Amber
        ["#65b99b", "#5da98d"], // Green
        ["#5bafca", "#529fb8"], // Teal
        ["#8d98af", "#808ba0"], // Slate
        ["#d97878", "#c76c6c"]  // Red
    ];

    // Migrate the old pale-blue default without overwriting custom colours.
    if (cfg.cursorHighlightColor?.toLowerCase() === "#91b5ff") {
        cfg.cursorHighlightColor = "#6496ff";
    }

    function hoverHighlightRGB(hex) {
        const normalized = /^#[0-9a-f]{6}$/i.test(hex || "") ? hex : "#6496ff";
        const border = hoverHighlightPalette.find(pair => pair[0] === normalized.toLowerCase())?.[1] || normalized;
        const rgb = value => [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16)).join(", ");
        return {
            hover: `rgba(${rgb(normalized)}, 0.18)`,
            border: `rgba(${rgb(border)}, 0.30)`
        };
    }

    const st = {
        active: false,
        loading: false,
        next: null,
        chapters: new Set(),
        count: 0,
        root: null,
        content: null,
        toolbar: null,
        status: null,
        hidden: [],
        image: null,
        timer: null,
        scrollHandler: null,
        originals: {},

        audio: new Audio(),
        browserUtterance: null,
        browserSpeaking: false,
        playing: false,
        paused: false,
        index: 0,
        queue: [],
        generation: 0,
        request: null,
        prefetchRequest: null,
        prefetch: null,
        prefetchToken: 0,
        objectURL: null,
        audioReady: false,
        fetching: false,
        currentElement: null,
        gapTimer: null,
        watchdog: null,
        completed: false,
        advancing: false
    };

    const el = (tag, text) => {
        const n = document.createElement(tag);
        if (text !== undefined) n.textContent = text;
        return n;
    };

    const save = () => {
        localStorage.setItem(KEY, JSON.stringify(cfg));
    };

    const clean = s => (s || "")
        .replace(/\u00a0/g, " ")
        .replace(/\u200b/g, "")
        .replace(/\r/g, "")
        .replace(/[ \t]+/g, " ")
        .trim();

    function urlOf(value, base) {
        try {
            const u = new URL(value, base);
            if (!/^https?:$/.test(u.protocol)) return null;
            u.hash = "";
            return u.href;
        } catch {
            return null;
        }
    }

    // =====================================
    // Which pages are chapters
    // =====================================
    // The script runs on the websites listed in its header. On those it recognises a chapter by the shape of its
    // address and follows the "next chapter" link the page itself offers, so a new website needs only its
    // @match line (and @connect line) added to the header.

    const registrableHost = host => {
        const labels = host.replace(/^www\./, "").split(".");
        const tail = labels.slice(-2);
        return labels.length > 2 && /^(com|net|org|co|gov|edu)$/.test(tail[0]) && tail[1].length === 2 ? labels.slice(-3).join(".") : tail.join(".");
    };

    const sameSite = (a, b) => registrableHost(a) === registrableHost(b);

    // Any address that is not a list, an index or the site root. It is only ever used on a link the page itself
    // calls "next" or "previous", or whose title is a numbered chapter, so it need not be strict.
    function chapterShape(u) {
        const last = u.pathname.split("/").filter(Boolean).pop() || "";
        return !!last && !/^(index|list|dir|catalog|catalogue|toc|mulu|chapters?|all|info|bookinfo|book|novel|read|txt|home|search|login|register|user|bookcase|shelf)(\.\w+)?$/i.test(last);
    }

    function validChapter(url) {
        try {
            const u = new URL(url);
            if (!/^https?:$/.test(u.protocol)) return false;
            return sameSite(u.hostname, location.hostname) && chapterShape(u);
        } catch {
            return false;
        }
    }

    // Addresses that only look like chapters (a saved library may name other websites).
    function looksLikeChapter(url) {
        try { return chapterShape(new URL(url)); } catch { return false; }
    }

    // Advertising and site notices that sit inside the text of many sites.
    function junkLine(line) {
        if (line.length > 70) return false;
        return /(请|請)?(收藏|记住|記住|牢记|牢記|加入书签|加入書籤).{0,16}(网址|網址|域名|本站|书签|書籤)/.test(line)
            || /(天才|一秒).{0,6}(记住|記住)/.test(line)
            || /(手机|手機|移动|移動)(用户|端|版)?.{0,8}(请|請)?(浏览|瀏覽|阅读|閱讀|访问|訪問)/.test(line)
            || /(本章|本節|本节)(未完|还有|還有).{0,12}(下一页|下一頁|继续|繼續)/.test(line)
            || /^(温馨提示|溫馨提示|友情提示|提示：|最新网址|最新網址|域名|新书推荐|新書推薦|推荐阅读|推薦閱讀)/.test(line)
            || /^(https?:\/\/|www\.)\S+$/i.test(line)
            || /^[（(]?(本章完|未完待续|未完待續|待续|待續)[）)]?$/.test(line)
            || /(最新章节|最新章節).{0,10}(无弹窗|無彈窗|全文阅读|全文閱讀)/.test(line);
    }

    // A "next chapter" address the page keeps in a script rather than in a link.
    function scriptLink(doc, current, names) {
        const pattern = new RegExp(`(?:${names})\\s*[=:]\\s*["']([^"']+)["']`, "i");
        for (const script of doc.querySelectorAll("script:not([src])")) {
            const found = pattern.exec(script.textContent || "");
            const url = found && urlOf(found[1], current);
            if (url && validChapter(url) && url !== current) return url;
        }
        const link = doc.querySelector('link[rel="next"][href]');
        const url = link && urlOf(link.getAttribute("href"), current);
        return url && names.includes("next") && validChapter(url) && url !== current ? url : null;
    }


    function http(url, options = {}) {
        let handle;
        const promise = new Promise((resolve, reject) => {
            handle = GM_xmlhttpRequest({
                method: options.method || "GET",
                url,
                timeout: 30000,
                headers: options.headers || {},
                data: options.data,
                responseType: options.binary ? "blob" : "text",
                onload: r => {
                    if (r.status >= 200 && r.status < 300) {
                        resolve(r);
                    } else {
                        reject(new Error("HTTP " + r.status));
                    }
                },
                onerror: () => reject(new Error("Network error")),
                ontimeout: () => reject(new Error("Request timed out")),
                onabort: () => reject(new Error("Cancelled"))
            });
        });

        return {
            promise,
            abort: () => handle?.abort?.()
        };
    }

    // A clean copy of the defaults, with page margins resolved on first use.
    const freshSettings = () => JSON.parse(JSON.stringify(defaults));

    // =====================================
    // v3 interface: shared constants and small helpers
    // =====================================

    const plural = (count, one, many = one + "s") => `${count} ${count === 1 ? one : many}`;

    const VOICES = [
        ["zh-CN-YunxiNeural", "Yunxi", "男聲", "Mandarin, male"],
        ["zh-CN-YunjianNeural", "Yunjian", "男聲", "Mandarin, male"],
        ["zh-CN-XiaoxiaoNeural", "Xiaoxiao", "女聲", "Mandarin, female"],
        ["zh-TW-YunJheNeural", "YunJhe", "臺灣男聲", "Taiwan, male"]
    ];
    const ENGINES = [
        ["auto", "Automatic", "自動", "Edge first, browser voice if Edge fails"],
        ["edge", "Edge only", "僅 Edge", "Local Edge TTS server"],
        ["melo", "MeloTTS", "MeloTTS", "Offline, on your GPU"],
        ["browser", "Browser", "瀏覽器", "Voices built into this browser"]
    ];
    const SPEED_MIN = 0.5, SPEED_MAX = 3;
    const CONTROLS_DELAY = 3500;
    // Options that were removed from the interface. They keep these values.
    const FIXED_SETTINGS = {
        chapterTitlePosition: "left", clockSize: 17, clockOpacity: 45, highlightStyle: "borderless",
        showPageNumber: true, showSpreadDivider: true, animateOrientation: true, showChapterETA: true,
        aiPrefetch: true, fullscreenPinch: true, zoomCurve: "linear", pageCurlShadow: 35, dictionaryWidth: 360,
        annotationDottedOpacity: 85, annotationSolidOpacity: 75, annotationHighlightOpacity: 35
    };
    const SWIPE_PRESETS = {
        low: { gestureThreshold: 100, gestureActivation: 10, gestureResistance: 150, gestureCommit: 60, gestureRelease: 300 },
        normal: { gestureThreshold: 65, gestureActivation: 5, gestureResistance: 100, gestureCommit: 50, gestureRelease: 250 },
        high: { gestureThreshold: 40, gestureActivation: 3, gestureResistance: 70, gestureCommit: 35, gestureRelease: 200 }
    };
    const clampNumber = (value, min, max) => Math.max(min, Math.min(max, value));
    const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

    // The reading library (bookmarks, notes, positions, history, time read, which sites hold which book) is kept
    // in the userscript's own storage, which every website the script runs on shares. Everything else
    // (settings and so on) stays with the website it was set on.
    const SHARED_KEYS = new Set(["cnr-bookmarks-v1", "cnr-annotations-v1", "cnr-progress-v1", "cnr-chapters-v1", "cnr-stats-v1", "cnr-books-v1"]);
    const sharedStore = typeof GM_getValue === "function" && typeof GM_setValue === "function";

    function readStore(key, fallback) {
        try {
            if (sharedStore && SHARED_KEYS.has(key)) {
                const raw = GM_getValue(key, undefined);
                return raw === undefined || raw === null ? fallback : JSON.parse(raw);
            }
            const value = JSON.parse(localStorage.getItem(key));
            return value ?? fallback;
        } catch {
            return fallback;
        }
    }

    function writeStore(key, value) {
        try {
            if (sharedStore && SHARED_KEYS.has(key)) { GM_setValue(key, JSON.stringify(value)); return true; }
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch {
            return false;
        }
    }

    // What this website saved in its own storage before the library was shared is merged in, once per website.
    function importLocalLibrary() {
        if (!sharedStore) return;
        const flag = "cnr-imported:" + location.origin;
        try {
            if (GM_getValue(flag, false)) return;
            for (const key of SHARED_KEYS) {
                let local;
                try { local = JSON.parse(localStorage.getItem(key)); } catch { continue; }
                if (!local) continue;
                const shared = readStore(key, null);
                let merged = local;
                if (Array.isArray(local)) {
                    const map = new Map((Array.isArray(shared) ? shared : []).map(r => [r.id, r]));
                    for (const r of local) if (r && !map.has(r.id)) map.set(r.id, r);
                    merged = [...map.values()];
                } else if (shared && typeof shared === "object") {
                    merged = { ...shared };
                    for (const [k, v] of Object.entries(local)) {
                        if (key === "cnr-stats-v1") merged[k] = Math.max(Number(merged[k]) || 0, Number(v) || 0);
                        else if (!(merged[k]?.time > v?.time)) merged[k] = v;
                    }
                }
                writeStore(key, merged);
            }
            GM_setValue(flag, true);
        } catch (error) { console.warn("[Novel Reader] Could not import the saved library", error); }
    }
    importLocalLibrary();

    // Script conversion uses the OpenCC library the script already requires.
    const scriptConverters = {};
    function converterFor(mode) {
        if (mode !== "simplified" && mode !== "traditional") return null;
        if (!(mode in scriptConverters)) {
            try {
                scriptConverters[mode] = typeof OpenCC === "undefined" ? null : OpenCC.Converter(
                    mode === "simplified" ? { from: "tw", to: "cn" } : { from: "cn", to: "tw" });
            } catch (error) {
                console.warn("[Novel Reader] Script conversion unavailable", error);
                scriptConverters[mode] = null;
            }
        }
        return scriptConverters[mode];
    }

    function convertScript(text, mode = cfg.scriptConvert) {
        const convert = converterFor(mode);
        return convert ? convert(String(text || "")) : text;
    }

    // Saved bookmarks and notes must still match after switching scripts.
    function quoteVariants(quote) {
        return [...new Set([quote, convertScript(quote, "simplified"), convertScript(quote, "traditional")])]
            .filter(Boolean);
    }

    function findSentence(items, line, quote) {
        const variants = quoteVariants(quote);
        const matches = node => variants.includes(node?.textContent.trim());
        return (matches(items[line]) ? items[line] : items.find(matches)) || looseSentence(items, quote) || null;
    }

    function relativeLuminance(hex) {
        const value = String(hex || "").replace(/^#/, "");
        const full = value.length === 3 ? value.replace(/./g, c => c + c) : value;
        if (!/^[0-9a-f]{6}$/i.test(full)) return 0;
        return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16) / 255)
            .reduce((sum, v, i) => sum + [0.2126, 0.7152, 0.0722][i] *
                (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), 0);
    }

    function contrastRatio(a, b) {
        const [x, y] = [relativeLuminance(a), relativeLuminance(b)].sort((m, n) => n - m);
        return (x + 0.05) / (y + 0.05);
    }

    function mixHex(a, b, amount) {
        const parse = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
        const from = parse(a), to = parse(b);
        return "#" + from.map((v, i) => Math.round(v + (to[i] - v) * amount)
            .toString(16).padStart(2, "0")).join("");
    }

    // The controls take their colours from the reading theme. The accent is
    // nudged toward the text colour until it stays legible on that theme.
    function applyChromeTheme() {
        const hex = value => /^#[0-9a-f]{6}$/i.test(value || "") ? value : null;
        const bg = hex(cfg.background) || "#000000";
        const fg = hex(cfg.foreground) || "#e8e8e8";
        let accent = hex(cfg.cursorHighlightColor) || "#6496ff";
        for (let i = 1; i <= 10 && contrastRatio(accent, bg) < 3.2; i++) {
            accent = mixHex(accent, fg, i / 10);
        }
        st.root.dataset.tone = relativeLuminance(bg) > 0.35 ? "light" : "dark";
        st.root.style.setProperty("--cx-accent", accent);
        st.root.style.setProperty("--cx-on-accent",
            contrastRatio(accent, "#000000") > contrastRatio(accent, "#ffffff") ? "#0b0d10" : "#ffffff");
    }

    function effectiveVolume() {
        return cfg.muted ? 0 : clampNumber(Number(cfg.volume) / 100 || 0, 0, 1);
    }

    function bookTitle(doc = document, loc = location, bookPage = false) {
        const host = loc.hostname.replace(/^www\./, "");
        const siteWord = /^(首頁|首页|主頁|主页|主頁面|home|index|目錄|目录|書架|书架|排行榜?|分類|分类|返回|登入|登录|註冊|注册|搜索|搜尋|我的|男生|女生|全部)$|小說網|小说网|電子書|电子书|書院|书院|閱讀|阅读|文學|文学|書屋|书屋|書城|书城|書庫|书库|書吧|书吧|筆趣|笔趣|最新章節|最新章节|免費|免费|在線|在线|全文|\.(com|net|org|tw|cc|co|la|me|info)\b/i;
        const chapterWord = /第\s*[\d零〇一二三四五六七八九十百千萬万兩两]+\s*[章節节回话話]|^\s*chapter\s*\d+/i;
        // A name with the chapter part cut off: "蟲真人 第二百節：春秋蟬！" gives "蟲真人".
        const bare = text => clean(String(text || "").replace(/\s*(第\s*[\d零〇一二三四五六七八九十百千萬万兩两]+\s*[章節节回话話]|chapter\s*\d+).*$/i, "")).replace(/(最新章[節节]|章[節节]目[錄录]|章[節节]列表|全文[閱阅]讀?|[在線线]+[閱阅]讀?|目[錄录])$/, "").replace(/[《》「」『』]/g, "").trim();
        const ok = text => text && text.length >= 2 && text.length <= 40 && !siteWord.test(text) && !chapterWord.test(text) && text.toLowerCase() !== host && text.toLowerCase() !== host.split(".")[0];
        const meta = doc.querySelector('meta[property="og:novel:book_name"],meta[property="og:book:title"],meta[name="book_name"]')?.content;
        if (meta && clean(meta)) return clean(meta);
        // Structured data and the breadcrumb often name the book plainly.
        for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
            try { const walk = x => Array.isArray(x) ? x.map(walk).find(Boolean) : x && typeof x === "object" ? ((/Book|Novel/i.test(String(x["@type"])) && ok(clean(x.name))) ? clean(x.name) : (walk(x.isPartOf) || walk(x.itemListElement) || walk(x.item))) : null; const found = walk(JSON.parse(script.textContent)); if (found) return found; } catch { }
        }
        // A link back to the folder this chapter sits in is the book's own page.
        const folder = loc.pathname.replace(/[^/]*$/, "");
        const toBook = folder.length > 1 ? [...doc.querySelectorAll("a[href]")].filter(a => { try { return new URL(a.getAttribute("href"), loc.href).pathname.replace(/index\.\w+$/, "") === folder; } catch { return false; } }).map(a => bare(a.textContent)).filter(ok) : [];
        const crumb = [...toBook, ...[...doc.querySelectorAll('nav a,.breadcrumb a,.crumb a,.nav a,.path a,.bread a,#nav a,.location a,.bookname a,.book-name a,.title a,h1 a,h2 a,.reader-title a')].map(a => bare(a.textContent)).filter(ok)];
        const raw = doc.title.split(/\s*[_|｜\-－—–·»›>]+\s*/).map(clean).filter(Boolean);
        const fromTitle = raw.map(bare).filter(ok);
        const linked = fromTitle.find(part => crumb.includes(part));
        // "蟲真人 第二百節：春秋蟬！" starts with the book; otherwise the book is a later part, after the chapter's name.
        const prefix = raw[0] && chapterWord.test(raw[0]) && ok(bare(raw[0])) ? bare(raw[0]) : "";
        const later = raw.slice(1).map(bare).find(ok);
        // On the book's own page its heading, and the page title, name it.
        const heads = bookPage ? [doc.querySelector('meta[property="og:title"]')?.content, ...[...doc.querySelectorAll("h1,h2,.bookname,.book-title,.booktitle,.info h1")].map(e => e.textContent)].map(bare).filter(ok) : [];
        // Some sites only name the book in the page description: "蠱真人,蠱真人小說閱讀,…".
        const words = [doc.querySelector('meta[name="description"]')?.content, doc.querySelector('meta[name="keywords"]')?.content].join(",").split(/[,，、]/).map(clean).filter(Boolean);
        const described = ok(words[0]) && words.filter(w => w.includes(words[0])).length >= 3 ? words[0] : "";
        const named = heads[0] || linked || prefix || later || fromTitle[0] || crumb[0] || described;
        return named || host;
    }

    function findPrevious(doc, current) {
        const options = [];
        for (const a of doc.querySelectorAll("a[href]")) {
            const url = urlOf(a.getAttribute("href"), current);
            if (!validChapter(url) || url === current) continue;
            const label = clean(a.textContent);
            let score = 0;
            if (/上一章|上章|上一節|上一节|上一頁|上一页/.test(label)) score += 100;
            if (/prev/i.test([a.id, typeof a.className === "string" ? a.className : "", a.rel].join(" "))) score += 60;
            if (/下一章|下一页|下一頁|目錄|目录/.test(label)) score -= 100;
            if (score > 0) options.push({ url, score });
        }
        options.sort((a, b) => b.score - a.score);
        return options[0]?.url || null;
    }

    // =====================================
    // Icons (one stroke style, drawn on a 24px grid)
    // =====================================

    const ICONS = {
        play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
        pause: '<path d="M7.5 5h3v14h-3zM13.5 5h3v14h-3z" fill="currentColor" stroke="none"/>',
        prev: '<path d="M18 6l-8 6 8 6zM6.5 6v12"/>',
        next: '<path d="M6 6l8 6-8 6zM17.5 6v12"/>',
        chapterPrev: '<path d="M14.5 6l-6 6 6 6"/>',
        chapterNext: '<path d="M9.5 6l6 6-6 6"/>',
        doublePrev: '<path d="M11.5 6l-6 6 6 6M18.5 6l-6 6 6 6"/>',
        doubleNext: '<path d="M12.5 6l6 6-6 6M5.5 6l6 6-6 6"/>',
        replay: '<path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4"/>',
        repeat: '<path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4"/>',
        locate: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
        volume: '<path d="M4 9.5h3.5L12 6v12l-4.500-3.500H4zM15.5 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>',
        muted: '<path d="M4 9.500h3.500L12 6v12l-4.500-3.500H4zM16 9.500l5 5M21 9.500l-5 5"/>',
        timer: '<path d="M19 15.500A8 8 0 0 1 8.500 5a8 8 0 1 0 10.500 10.500z"/>',
        tv: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 3l3 4M16 3l-3 4M10 11.5v4l4-2z"/>',
        scroll: '<path d="M4 6h9M4 12h9M4 18h6M18 5v14M15 16l3 3 3-3"/>',
        expand: '<path d="M6 14.500l6-6 6 6"/>',
        collapse: '<path d="M6 9.500l6 6 6-6"/>',
        list: '<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.010M4.500 12h.010M4.500 18h.010"/>',
        bookmark: '<path d="M6.500 3.500h11v17l-5.500-4-5.500 4z"/>',
        bookmarks: '<path d="M8.500 7.500h10v13l-5-3.500-5 3.500z"/><path d="M5.500 16.500v-13h10v1.500"/>',
        bookmarkOn: '<path d="M6.500 3.500h11v17l-5.500-4-5.500 4z" fill="currentColor"/>',
        note: '<path d="M5 3.500h14v12l-5 5H5zM14 20.500v-5h5M8.500 8.500h7M8.500 12h5"/>',
        search: '<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5.500 5.500"/>',
        type: '<path d="M3 18.500L8.500 5.500l5.500 13M5 14h7M15 18.500l3-7 3 7M16 16.500h4"/>',
        settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
        fullscreen: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
        more: '<path d="M5 12h.010M12 12h.010M19 12h.010" stroke-width="3"/>',
        close: '<path d="M6 6l12 12M18 6L6 18"/>',
        help: '<circle cx="12" cy="12" r="8.500"/><path d="M9.500 9.500a2.600 2.600 0 0 1 5 .800c0 1.700-2.500 2-2.500 3.700M12 17h.010"/>',
        command: '<path d="M5 7l5 5-5 5M12.500 17H19"/>',
        trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10.500v6M14 10.500v6"/>',
        edit: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
        download: '<path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 19.500h14"/>',
        clockface: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
        palette: '<path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.500 0 2-1 1.500-2s0-2.500 1.500-2.500h2a3.500 3.500 0 0 0 3.500-3.500c0-5-4-9-8.500-9z"/><path d="M7.500 12h.010M9.500 8h.010M14.500 8h.010" stroke-width="2.600"/>',
        layout: '<path d="M4 4.500h16v15H4zM12 4.500v15"/>',
        pages: '<path d="M12 6.500C10 5 7 4.500 3.500 5v13.500C7 18 10 18.500 12 20c2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500V20"/>',
        image: '<path d="M4 4.500h16v15H4zM4 16.500l5-5 4 4 3-3 4 4"/><circle cx="9" cy="8.800" r="1.300"/>',
        headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3M4 14h3.500v6H4zM16.500 14H20v6h-3.500z"/>',
        book: '<path d="M5 4.500h13.500v15H7a2 2 0 0 1-2-2zM5 17.500a2 2 0 0 1 2-2h11.500"/>',
        keyboard: '<path d="M3 6.500h18v11H3zM7 10h.010M11 10h.010M15 10h.010M7.500 14h9"/>',
        sliders: '<path d="M6 4v9M6 17v3M12 4v3M12 11v9M18 4v11M18 19v1M4 15h4M10 9h4M16 17h4"/>',
        minus: '<path d="M5 12h14"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        translate: '<path d="M3.500 6h10M8.500 4v2M11.500 6c-1 4-4 7-7.500 8.500M6 9.500c1.500 2 3.500 3.500 5.500 4.500M12.500 20l4-10 4 10M14 16.500h5"/>',
        reset: '<path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4"/>'
    };

    function icon(name) {
        return `<svg class="cx-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ""}</svg>`;
    }

    function setIcon(node, name) {
        if (node.dataset.icon === name) return;
        node.dataset.icon = name;
        // Only the drawing is swapped, so badges and labels beside it survive.
        node.querySelector(":scope > .cx-icon")?.remove();
        node.insertAdjacentHTML("afterbegin", icon(name));
    }

    // =====================================
    // Control factory
    // Every control registers a sync function on its own node, so
    // syncSettingsControls() refreshes whatever is currently on screen.
    // =====================================

    function button(parent, text, callback) {
        const b = el("button", text);
        b.type = "button";
        b.onclick = callback;
        parent.append(b);
        return b;
    }

    function textButton(parent, label, callback, variant = "") {
        const b = button(parent, label, callback);
        b.className = "cx-btn" + (variant ? " cx-" + variant : "");
        return b;
    }

    function iconButton(parent, name, label, callback, variant = "") {
        const b = button(parent, "", callback);
        b.className = "cx-iconbtn" + (variant ? " cx-" + variant : "");
        setIcon(b, name);
        b.title = label;
        b.setAttribute("aria-label", label);
        return b;
    }

    // A scroll area keeps room for its scrollbar. That room is pushed out into the panel's own
    // padding, so the controls above it and the content inside it share one width and one centre.
    function tuckScrollbar(scroller, host) {
        const fit = () => {
            const gap = scroller.offsetWidth - scroller.clientWidth;
            host.style.setProperty("--cx-gap", Math.min(12, Math.max(0, gap)) + "px");
        };
        const watch = new ResizeObserver(fit);
        watch.observe(scroller);
        fit();
    }

    function bind(node, sync) {
        node.dataset.cxBind = "";
        node._cxSync = sync;
        sync();
        return node;
    }

    function syncSettingsControls() {
        if (!st.root) return;
        st.root.dataset.aiBackground = String(!!cfg.aiBackground);
        for (const node of st.root.querySelectorAll("[data-cx-bind]")) node._cxSync?.();
    }

    // One place where a setting changes. Reading-mode keys keep the position.
    function setSetting(key, value, options = {}) {
        if (key === "orientation") switchOrientation(value);
        else if (key === "navigation") switchNavigation(value);
        else {
            cfg[key] = value;
            if (options.apply !== false) applySettings();
            else { save(); syncSettingsControls(); }
        }
        options.then?.(value);
    }

    function settingRow(parent, label, options, className = "") {
        const row = el("div");
        row.className = "cx-row " + className;
        const text = el("div");
        text.className = "cx-row-text";
        if (label) {
            const caption = el("span", label);
            caption.className = "cx-row-label";
            text.append(caption);
        }
        if (options.help) {
            const help = el("span", options.help);
            help.className = "cx-help-text";
            text.append(help);
        }
        row.append(text);
        parent.append(row);
        return row;
    }

    function visibility(row, options) {
        if (options.when) row.hidden = !options.when();
    }

    function toggleControl(parent, label, key, options = {}) {
        const row = settingRow(parent, label, options, "cx-switch-row");
        const input = el("input");
        input.type = "checkbox";
        input.className = "cx-switch";
        input.setAttribute("role", "switch");
        input.setAttribute("aria-label", label);
        input.dataset.cnrSetting = key;
        input.onchange = () => setSetting(key, input.checked, options);
        row.append(input);
        row.onclick = event => {
            if (event.target !== input) input.click();
        };
        bind(row, () => {
            input.checked = !!cfg[key];
            visibility(row, options);
        });
        return row;
    }

    function segmentControl(parent, label, key, choices, options = {}) {
        const row = settingRow(parent, label, options, "cx-stack");
        const group = el("div");
        group.className = "cx-seg";
        group.setAttribute("role", "group");
        group.setAttribute("aria-label", label || key);
        group.dataset.cnrSetting = key;
        for (const [value, name] of choices) {
            const b = button(group, name, () => setSetting(key, value, options));
            b.dataset.value = value;
        }
        row.append(group);
        bind(row, () => {
            const current = String(options.read ? options.read() : cfg[key]);
            for (const b of group.children) b.setAttribute("aria-pressed", String(b.dataset.value === current));
            visibility(row, options);
        });
        return row;
    }

    function selectControl(parent, label, key, choices, options = {}) {
        const row = settingRow(parent, label, options, "cx-select-row");
        const input = el("select");
        input.className = "cx-select";
        input.setAttribute("aria-label", label);
        input.dataset.cnrSetting = key;
        // Choices may depend on other settings, in which case they are given as a function.
        let offered = null;
        const fill = () => {
            const list = typeof choices === "function" ? choices() : choices;
            const signature = list.map(c => c[0]).join();
            if (signature === offered) return;
            offered = signature;
            input.replaceChildren(...list.map(([value, name]) => new Option(name, value)));
        };
        input.onchange = () => {
            const value = options.number ? Number(input.value) : input.value;
            setSetting(key, value, options);
        };
        row.append(input);
        bind(row, () => {
            fill();
            const value = String(options.read ? options.read() : cfg[key]);
            if (input.value !== value) input.value = value;
            visibility(row, options);
        });
        return row;
    }

    function sliderDefault(key) {
        let value = defaults[key];
        if (value === -1 && /Page(Top|Bottom|Side|Gutter)$/.test(key)) {
            value = key.endsWith("Gutter") ? 2 * defaults.pageMargin + 32
                : key === "verticalPageTop" ? defaults.verticalTop
                    : key === "verticalPageBottom" ? defaults.verticalBottom : defaults.pageMargin;
        }
        return value;
    }

    function sliderControl(parent, label, key, min, max, step, suffix = "", options = {}) {
        const row = settingRow(parent, label, options, "cx-slider-row");
        const entry = el("div");
        entry.className = "cx-value";
        const reset = iconButton(entry, "reset", nt("Reset ", "重設 ") + label, () => {
            setSetting(key, sliderDefault(key), options);
        }, "mini");
        const number = el("input");
        number.type = "number";
        number.className = "cx-number";
        Object.assign(number, { min, max, step: "any" });
        number.setAttribute("aria-label", label + (suffix ? ` (${suffix.trim()})` : ""));
        number.dataset.cnrSetting = key;
        entry.append(number);
        if (suffix) {
            const unit = el("span", suffix.trim());
            unit.className = "cx-unit";
            entry.append(unit);
        }
        const range = el("input");
        range.type = "range";
        range.className = "cx-range";
        Object.assign(range, { min, max, step });
        range.setAttribute("aria-label", label);
        range.dataset.cnrSetting = key;
        row.append(entry, range);
        range.oninput = () => setSetting(key, Number(range.value), options);
        const commit = () => {
            const raw = number.value.trim();
            if (!raw || !Number.isFinite(Number(raw))) { number.value = cfg[key]; return; }
            range.value = clampNumber(Number(raw), min, max); // snaps to the slider step
            range.oninput();
            number.value = cfg[key];
        };
        number.onchange = commit;
        number.onkeydown = event => {
            event.stopPropagation();
            if (event.key === "Enter") { event.preventDefault(); number.blur(); }
            if (event.key === "Escape") { event.preventDefault(); number.value = cfg[key]; number.blur(); }
        };
        bind(row, () => {
            const value = Number(cfg[key]);
            if (Number(range.value) !== value) range.value = value;
            if (document.activeElement !== number) number.value = Math.round(value * 100) / 100;
            range.style.setProperty("--fill", clampNumber((value - min) / (max - min) * 100, 0, 100) + "%");
            reset.style.visibility = value === Number(sliderDefault(key)) ? "hidden" : "visible";
            visibility(row, options);
        });
        return row;
    }

    function colorControl(parent, label, key, options = {}) {
        const row = settingRow(parent, label, options, "cx-color-row");
        const picker = el("input");
        picker.type = "color";
        picker.setAttribute("aria-label", label + nt(" picker", " 選色器"));
        picker.dataset.cnrSetting = key;
        const hex = el("input");
        hex.type = "text";
        hex.maxLength = 7;
        hex.className = "cx-hex";
        hex.setAttribute("aria-label", label + nt(" hex colour", " 色碼"));
        hex.dataset.cnrSetting = key;
        picker.oninput = () => setSetting(key, picker.value, options);
        hex.onchange = () => {
            if (/^#[0-9a-f]{6}$/i.test(hex.value)) setSetting(key, hex.value.toLowerCase(), options);
            else hex.value = cfg[key];
        };
        row.append(picker, hex);
        bind(row, () => {
            picker.value = /^#[0-9a-f]{6}$/i.test(cfg[key]) ? cfg[key] : "#000000";
            if (document.activeElement !== hex) hex.value = cfg[key];
            visibility(row, options);
        });
        return row;
    }

    function actionBar(parent, actions, options = {}) {
        const row = el("div");
        row.className = "cx-row cx-actions";
        for (const [label, callback, variant] of actions) textButton(row, label, callback, variant);
        parent.append(row);
        bind(row, () => visibility(row, options));
        return row;
    }

    function noteText(parent, text, options = {}) {
        const note = el("p", text);
        note.className = "cx-row cx-note";
        parent.append(note);
        bind(note, () => visibility(note, options));
        return note;
    }

    function settingsGroup(page, title, options = {}) {
        const group = el(options.collapsed ? "details" : "section");
        group.className = "cx-group";
        const heading = el(options.collapsed ? "summary" : "h3", title);
        const body = el("div");
        body.className = "cx-group-body";
        group.append(heading, body);
        page.append(group);
        bind(group, () => visibility(group, options));
        if (options.reset) {
            const reset = textButton(group, nt("Reset sliders", "重設滑桿"), () => {
                for (const input of body.querySelectorAll("input[type=range][data-cnr-setting]")) {
                    // Hidden orientation-specific sliders keep their values.
                    if (input.closest(".cx-row").hidden) continue;
                    const key = input.dataset.cnrSetting;
                    cfg[key] = sliderDefault(key);
                }
                for (const key of options.resetKeys || []) cfg[key] = defaults[key];
                applySettings();
            }, "quiet");
            reset.classList.add("cx-group-reset");
            if (options.resetKeys) group.dataset.resetKeys = "";
        }
        return body;
    }

    // =====================================
    // Chapter extraction
    // =====================================

    const selectors = [
        "#chaptercontent", "#chapterContent",
        "#content", "#BookText", "#booktext",
        "#read-content", "#readContent",
        ".chapter-content", ".chapterContent",
        ".chapter_content", ".read-content",
        ".readContent", ".read-content-box",
        ".article-content", ".articleContent",
        ".articlebody", ".txtnav", ".txt",
        "article", "main"
    ];

    // biquges123.com: restrict extraction to the actual novel chapter,
    // never the page wrapper or navigation/advertisement containers.
    function isBiquges123() {
        return !/(^|\.)(ixdzs\.tw|zhys\.tw|novel543\.com)$/i.test(location.hostname);
    }

    function findBiqugesContent(doc) {
        const preferred = [
            '#chaptercontent', '#chapterContent', '#content',
            '#BookText', '#booktext', '.chapter-content',
            '.read-content', '.content', '#txt', '.txt',
            '.txtnav', '#txtcontent', '#TextContent', '#nr1', '#nr', '#htmlContent', '#chapter_content', '.chapter_content',
            '#acontent', '#articlecontent', '#article', '#contentbox', '.contentbox', '#ChapterBody', '#text', '.novelcontent', '.chapter-body'
        ];
        for (const selector of preferred) {
            const node = doc.querySelector(selector);
            if (node && clean(node.textContent).length > 300) return node;
        }
        // Fallback only to text-dense elements with little navigation.
        let best = null;
        let bestScore = -Infinity;
        for (const node of doc.querySelectorAll('article,main,section,div')) {
            if (node.closest('#cnr-root')) continue;
            const text = clean(node.textContent);
            if (text.length < 500) continue;
            const links = [...node.querySelectorAll('a')].reduce(
                (sum, a) => sum + clean(a.textContent).length, 0);
            const score = text.length - links * 8 -
                node.querySelectorAll('a,button,select,input').length * 60;
            if (score > bestScore) { bestScore = score; best = node; }
        }
        return best;
    }

    function findContent(doc) {
        if (isBiquges123()) return findBiqugesContent(doc);
        let best = null;
        let score = -1;

        for (const selector of selectors) {
            for (const node of doc.querySelectorAll(selector)) {
                const length = clean(node.textContent).length;
                if (length > score) {
                    score = length;
                    best = node;
                }
            }
        }

        if (score < 200) {
            for (const node of doc.querySelectorAll(
                "div,section,article,main"
            )) {
                const links = [
                    ...node.querySelectorAll("a")
                ].reduce(
                    (sum, a) => sum + clean(a.textContent).length,
                    0
                );

                const value =
                    clean(node.textContent).length - links * 2;

                if (value > score) {
                    score = value;
                    best = node;
                }
            }
        }

        return best;
    }

    function extractParagraphs(node) {
        if (isBiquges123()) {
            const clone = node.cloneNode(true);
            clone.querySelectorAll('script,style,noscript,nav,footer,header,aside,form,button,select,input,iframe,.ads,.advert,.pagination,.chapter-nav').forEach(n => n.remove());
            clone.querySelectorAll('br').forEach(n => n.replaceWith(document.createTextNode('\n')));
            // A detached copy has no layout, so its paragraphs need their breaks written in.
            clone.querySelectorAll('p,div,li,h1,h2,h3,h4,blockquote,section,article,tr').forEach(n => { n.before('\n'); n.after('\n'); });
            const raw = clone.innerText || clone.textContent || '';
            const heading = clean(document.querySelector('h1')?.textContent || '');
            return raw.split(/\n+/).map(clean).filter(Boolean)
                .filter(t => !/^(上一章|下一章|章节目录|目录|热门推荐|加载中|！！！)$/.test(t))
                .filter(t => !/^本站所有小说为转载作品/.test(t))
                .filter(t => !junkLine(t))
                .map(t => heading ? t.replaceAll(heading, '').trim() : t)
                .filter(Boolean);
        }

        const clone = node.cloneNode(true);

        clone.querySelectorAll(
            "script,style,noscript,iframe,svg,canvas," +
            "button,form,nav,footer,header,aside," +
            "img,video,audio,input,.ads,.advert," +
            ".advertisement,.ad,.toolbar,.pagination," +
            ".page-nav,.chapter-nav,.read-nav,.comment," +
            ".comments,.recommend,.share,.breadcrumb," +
            ".bookcase,.read-setting"
        ).forEach(n => n.remove());

        clone.querySelectorAll("br").forEach(n => {
            n.replaceWith(document.createTextNode("\n"));
        });

        const blocks = new Set([
            "P", "DIV", "SECTION", "ARTICLE",
            "H1", "H2", "H3", "H4",
            "LI", "BLOCKQUOTE"
        ]);

        const pieces = [];

        function walk(n) {
            if (n.nodeType === Node.TEXT_NODE) {
                pieces.push(n.nodeValue || "");
                return;
            }

            if (n.nodeType !== Node.ELEMENT_NODE) return;

            const block = blocks.has(n.tagName);
            if (block) pieces.push("\n");

            for (const child of n.childNodes) walk(child);

            if (block) pieces.push("\n");
        }

        walk(clone);

        return pieces.join("")
            .split(/\n+/)
            .map(clean)
            .filter(Boolean)
            .filter(s => !/^(上一章|下一章|返回目錄|加入書架|章节目录|上一页|下一页|目錄|目录)$/.test(s));
    }

    function findNext(doc, current) {
        const options = [];

        for (const a of doc.querySelectorAll("a[href]")) {
            const u = urlOf(a.getAttribute("href"), current);
            if (!validChapter(u) || u === current) continue;

            const label = clean(a.textContent);
            let score = 0;

            if (/下一章|下章|下一節|下一节|下一頁|下一页/.test(label)) {
                score += 100;
            }

            if (/next/i.test([
                a.id,
                typeof a.className === "string" ? a.className : "",
                a.rel
            ].join(" "))) {
                score += 60;
            }

            if (/上一章|上一页|上一頁|目錄|目录/.test(label)) {
                score -= 100;
            }

            if (score > 0) options.push({ url: u, score });
        }

        options.sort((a, b) => b.score - a.score);
        return options[0]?.url || scriptLink(doc, current, "next_page|nextpage|next_url|nexturl|next_chapter|nextchapter|nextPage|nextUrl") || null;
    }

    function parseChapter(doc, current) {
        const container = findContent(doc);
        if (!container) throw new Error("Chapter text not found");

        const title =
            clean(doc.querySelector(
                "h1,.chapter-title,.chapterTitle,.read-title"
            )?.textContent) ||
            clean(doc.title.split(/[_|－-]/)[0]) ||
            "Untitled chapter";

        const paragraphs = extractParagraphs(container);

        if (paragraphs[0] === title) paragraphs.shift();

        if (paragraphs.join("").length < 80) {
            throw new Error("Too little text found");
        }

        return {
            title,
            paragraphs,
            next: findNext(doc, current),
            prev: findPrevious(doc, current)
        };
    }

    // =====================================
    // v1.5 Sentence grouping
    // =====================================

    // Normal: split at sentence punctuation.
    // Dialogue: keep quoted speech together.
    // Paragraph: one segment per paragraph.
    //
    // Long segments are divided at natural
    // boundaries to avoid oversized TTS requests.

    function splitNormal(text) {
        return text.match(
            /[^。！？!?；;]+[。！？!?；;]+[」』”’】）)]*|[^。！？!?；;]+$/g
        )?.map(clean).filter(Boolean) || [text];
    }

    function splitDialogue(text) {
        const result = [];
        let buffer = "";

        const opening = "「『“‘（(";
        const closing = "」』”’）)";
        const punctuation = "。！？!?；;";

        const stack = [];

        const pairs = {
            "「": "」",
            "『": "』",
            "“": "”",
            "‘": "’",
            "（": "）",
            "(": ")"
        };

        function flush() {
            const text = clean(buffer);

            if (text) {
                result.push(text);
            }

            buffer = "";
        }

        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const nextChar = text[i + 1] || "";

            buffer += char;

            if (opening.includes(char)) {
                stack.push(pairs[char]);
            }

            else if (closing.includes(char)) {
                if (stack.length && stack[stack.length - 1] === char) {
                    stack.pop();
                }
            }

            // Split at punctuation outside quotations/parentheses.
            if (stack.length === 0 && punctuation.includes(char)) {

                const trailingCharacters = /[！？!?。．.…⋯；;」』」’）】》]/u;

                if (nextChar && trailingCharacters.test(nextChar)) {
                    continue;
                }

                flush();
                continue;
            }

            // Split after a closing quotation mark or parenthesis.
            if (stack.length === 0 && closing.includes(char)) {
                flush();
            }
        }

        flush();

        return result;
    }

    function limitLength(segments, max = 220) {
        const result = [];

        for (const segment of segments) {
            if (segment.length <= max) {
                result.push(segment);
                continue;
            }

            const parts = segment.match(
                /[^，,、]+[，,、]?/g
            ) || [segment];

            let buffer = "";

            function flush() {
                if (clean(buffer)) result.push(clean(buffer));
                buffer = "";
            }

            for (const part of parts) {
                if (buffer.length + part.length > max) flush();

                if (part.length > max) {
                    for (let i = 0; i < part.length; i += max) {
                        result.push(part.slice(i, i + max));
                    }
                } else {
                    buffer += part;
                }
            }

            flush();
        }

        return result.filter(Boolean);
    }

    function groupText(text) {
        if (cfg.grouping === "paragraph") {
            return limitLength([text], 350);
        }

        if (cfg.grouping === "normal") {
            return limitLength(splitNormal(text));
        }

        return limitLength(splitDialogue(text));
    }

    function appendChapter(chapter, current) {
        const section = el("section");
        section.className = "cnr-chapter";
        section.dataset.url = current;
        section.dataset.prev = chapter.prev || "";

        const heading = el("h2", convertScript(chapter.title));
        heading.dataset.original = chapter.title;
        section.append(heading);

        for (const paragraph of chapter.paragraphs) {
            const p = el("p");
            p.dataset.original = paragraph;
            p.className = "cnr-paragraph";
            section.append(p);
        }

        st.content.append(section);

        st.chapters.add(current);
        navCatalog.set(current,chapter.title);
        st.count++;
        st.next = chapter.next;

        rebuildQueue(false);
        if (cfg.navigation === "paginated") refreshPages();
        updateSceneProgress();

        // Only the end of the book is worth a message.
        if (!st.next) setStatus(nt("No next chapter found", "找不到下一章"));
    }

    // User-managed content filtering.
    // Rules are literal strings, not regular expressions.
    function filterReaderText(raw, rules = cfg) {
        let result = String(raw || "");

        const replacements = String(rules.replaceRules || "")
            .split(/\r?\n/);

        for (const rule of replacements) {
            const divider = rule.indexOf("=>");
            if (divider < 1) continue;

            const from = rule.slice(0, divider).trim();
            const to = rule.slice(divider + 2).trim();

            if (from) {
                result = result.split(from).join(to);
            }
        }

        const blocked = String(rules.removeLines || "")
            .split(/\r?\n/)
            .map(s => s.trim())
            .filter(Boolean);

        return result.split(/\r?\n/)
            .filter(line =>
                !blocked.some(phrase => line.includes(phrase))
            )
            .join("\n")
            .trim();
    }

    function applyContentFilters() {
        if (!st.content) return;

        const resume = st.playing && !st.paused;

        cancelPlayback();
        st.playing = false;
        st.paused = false;

        const keepPage = cfg.navigation === "paginated";
        const oldPage = pageIndex;
        rebuildQueue(true);
        pageSignature="";
        if (keepPage) { pageAnchor=null; pageIndex=oldPage; refreshPages(); }
        highlightCurrent(keepPage);
        updatePlayButton();

        if (resume && st.queue.length) {
            st.playing = true;
            playCurrent(keepPage);
            updatePlayButton();
        }
    }

    // Keep standalone ellipses visible but outside the playback queue.
    function isEllipsisOnly(text) {
        const core = String(text || '').replace(
            /[\s「」『』“”‘’"'（）()【】《》]/gu,
            ''
        );

        return /^[…⋯.．。！？!?；;，,、：:]+$/u.test(core);
    }

    function rebuildQueue(preserve = true) {
        const previous = preserve
            ? st.queue[st.index]?.element
            : null;

        const previousParagraph =
            previous?.closest(".cnr-paragraph");

        const previousText = previous?.textContent || "";

        for (const p of st.content.querySelectorAll(
            ".cnr-paragraph"
        )) {
            const original = convertScript(filterReaderText(p.dataset.original || ""));
            if (!preserve && p.dataset.cnrRendered === original) continue;
            p.dataset.cnrRendered = original;
            p.replaceChildren();
            p.style.display = original ? "" : "none";

            for (const text of groupText(original)) {
                const span = el("span", text);
                span.className = isEllipsisOnly(text) ? "cnr-silent" : "cnr-sentence";
                p.append(span);
            }
        }

        for (const heading of st.content.querySelectorAll(".cnr-chapter > h2[data-original]")) {
            const title = convertScript(heading.dataset.original);
            if (heading.textContent !== title) heading.textContent = title;
        }

        st.queue = [
            ...st.content.querySelectorAll(".cnr-sentence")
        ].map(element => ({
            element,
            text: element.textContent.trim()
        })).filter(item => item.text);

        if (previousParagraph) {
            const matches = st.queue
                .map((item, index) => ({ ...item, index }))
                .filter(item =>
                    item.element.closest(".cnr-paragraph") ===
                    previousParagraph
                );

            const variants = quoteVariants(previousText);
            const found = matches.find(item =>
                variants.some(v => item.text.includes(v) || v.includes(item.text))
            );

            if (found) {
                st.index = found.index;
            } else if (matches.length) {
                st.index = matches[0].index;
            }
        }

        st.index = Math.max(
            0,
            Math.min(st.index, Math.max(0, st.queue.length - 1))
        );
        navIndicators();
    }

    async function loadChapter(current, initial = false) {
        if (
            !st.active ||
            st.loading ||
            !current ||
            st.chapters.has(current)
        ) return false;

        st.loading = true;
        setStatus("Loading chapter...");

        let success = false;

        try {
            const doc = initial
                ? document
                : new DOMParser().parseFromString(
                    (await http(current).promise).responseText,
                    "text/html"
                );

            if (!st.active) return false;

            navCollect(doc,current);
            appendChapter(parseChapter(doc, current), current);
            success = true;
            refreshView();

        } catch (error) {
            console.error("[Novel Reader]", error);
            ui.loadError = error.message;
            setStatus("Chapter error: " + error.message);
        } finally {
            st.loading = false;
            setTimeout(autoLoad, 250);
        }

        return success;
    }

    function autoLoad() {
        if (
            !st.active ||
            navPending ||
            !cfg.autoLoad ||
            st.loading ||
            !st.next
        ) return;

        const remaining = cfg.orientation==='vertical' ? st.content.scrollWidth-st.content.clientWidth+st.content.scrollLeft : document.documentElement.scrollHeight-innerHeight-scrollY;

        if (cfg.navigation === "paginated") return;
        if (remaining < 1500) loadChapter(st.next);
    }

    // =====================================
    // Appearance
    // =====================================

    const fonts = {
        serif: '"Noto Serif CJK TC","Noto Serif CJK SC",serif',
        sans: '"Noto Sans CJK TC","Noto Sans CJK SC",sans-serif',
        kai: '"DFKai-SB","KaiTi",serif',
        mono: 'monospace',

        mingTC: '"Noto Serif CJK TC","Source Han Serif TC",serif',
        songSC: '"Noto Serif CJK SC","Source Han Serif SC",serif',
        heiTC: '"Noto Sans CJK TC","Source Han Sans TC",sans-serif',
        heiSC: '"Noto Sans CJK SC","Source Han Sans SC",sans-serif',
        pingfang: '"PingFang TC",sans-serif',

        wenkai: '"LXGW WenKai",serif',
        wenkaiMono: '"LXGW WenKai Mono",monospace',
        guankiap: '"GuanKiapTsingKhai-W","原俠正楷-W",serif',
        sourceHanSerif: '"Source Han Serif TC",serif',
        sourceHanSans: '"Source Han Sans TC",sans-serif',
        notoSerif: '"Noto Serif CJK TC",serif',
        notoSans: '"Noto Sans CJK TC",sans-serif'
    };

    async function loadSystemFonts() {
        try {
            try {
                const response = await http('http://127.0.0.1:8768/fonts').promise;
                const data = JSON.parse(response.responseText);
                if (!data.fonts?.length) throw Error('No Chinese fonts returned');
                cfg.installedFonts = [...new Set([...(cfg.manualFonts || []), ...data.fonts])]; save(); refreshFontMenus(); return;
            } catch (error) { console.warn('Local font service unavailable',error); }
            const w = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
            if(typeof w.queryLocalFonts !== 'function') throw Error('Local font API unavailable');
            const installed = await w.queryLocalFonts.call(w);
            cfg.installedFonts = [...new Set([...(cfg.manualFonts || []), ...installed.map(f=>f.family).filter(Boolean)])].sort((a,b)=>a.localeCompare(b));
            save(); refreshFontMenus();
        } catch(e) { alert('Cannot enumerate fonts: '+e.message+'\nUse Add font by name instead.'); }
    }

    let readerClockTimer = null;

    function updateReaderClock() {
        if (!st.root) return;

        let clock = document.getElementById("cnr-clock");

        if (!cfg.showClock) {
            clock?.remove();
            clearInterval(readerClockTimer);
            readerClockTimer = null;
            return;
        }

        if (!clock) {
            clock = document.createElement("div");
            clock.id = "cnr-clock";

            Object.assign(clock.style, {
                position: "fixed",
                top: "20px",
                right: "24px",
                fontSize: "17px",
                fontFamily: "sans-serif",
                fontWeight: "400",
                fontVariantNumeric: "tabular-nums",
                color: "var(--fg)",
                opacity: "0.45",
                textShadow: "0 1px 5px var(--bg)",
                pointerEvents: "none",
                userSelect: "none",
                zIndex: "90"
            });

            st.root.append(clock);
        }

        const corner = cfg.clockCorner || 'tr';
        clock.dataset.edge = corner[0];
        Object.assign(clock.style, {top:corner[0]==='t'?'20px':'auto',bottom:corner[0]==='b'?'20px':'auto',left:corner[1]==='l'?'24px':'auto',right:corner[1]==='r'?'24px':'auto',fontSize:cfg.clockSize+'px',opacity:cfg.clockOpacity/100});
        function updateTime() {
            clock.textContent = new Date().toLocaleTimeString(
                "en-US",
                {
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true
                }
            );
        }

        updateTime();

        clearInterval(readerClockTimer);
        readerClockTimer = setInterval(updateTime, 1000);
    }

    function refreshReaderBackground() {
        const root = st.root;
        if (!root || !root.isConnected) return;

        const color = cfg.background || "#000000";
        const alpha = Math.max(
            0,
            Math.min(0.95, Number(cfg.overlayOpacity) / 100 || 0)
        );
        const blur = Math.max(0, Number(cfg.overlayBlur) || 0);

        root.style.setProperty("--bg", color);
        root.style.setProperty("background-color", color, "important");
        root.style.setProperty("--overlay-alpha", String(alpha));
        root.style.setProperty("--overlay-blur", `${blur}px`);
        root.dataset.overlay = cfg.overlayMode || "none";

        document.documentElement.style.backgroundColor = color;
        document.body.style.backgroundColor = color;
    }

    function applySettings() {
        Object.assign(cfg, FIXED_SETTINGS);
        if (!st.root) return;

        const values = {
            "--highlight-color": cfg.highlightColor,
            "--classic-highlight-color": cfg.classicHighlightColor,
            "--cursor-highlight-color": cfg.cursorHighlightColor,
            "--cnr-hover-highlight-bg": hoverHighlightRGB(cfg.cursorHighlightColor).hover,
            "--cnr-hover-highlight-border": hoverHighlightRGB(cfg.cursorHighlightColor).border,
            "--bg": cfg.background,
            "--fg": cfg.foreground,
            "--size": cfg.size + "px",
            "--line": cfg.line,
            "--horizontal-paragraph-spacing": cfg.horizontalParagraphSpacing + "em",
            "--vertical-paragraph-spacing": cfg.verticalParagraphSpacing + "em",
            "--width": cfg.width + "px",
            "--font": cfg.font?.startsWith("system:")
                ? JSON.stringify(cfg.font.slice(7)) + ", serif"
                : (fonts[cfg.font] || fonts.serif),
            "--active-scale": cfg.activeScale / 100,
            "--cinema-panel-width": Math.ceil(Number(cfg.width) * Math.max(1, Number(cfg.activeScale)/100) + 2 * (24 + Number(cfg.textCurve)*.45)) + "px",
            "--active-brightness": cfg.activeBrightness / 100,
            "--tracking": cfg.letterSpacing + "px",
            "--text-shadow": `0 1px 2px rgba(0,0,0,${cfg.textShadow / 100}), 0 2px 9px rgba(0,0,0,${cfg.textShadow / 100})`,
            "--text-outline": (cfg.textOutline / 10) + "px",
            "--text-glow": cfg.textGlow / 100,
            "--overlay-alpha": Math.max(0, Math.min(0.95, cfg.overlayOpacity / 100)),
            "--overlay-blur": cfg.overlayBlur + "px"
        };

        for (const [key, value] of Object.entries(values)) {
            st.root.style.setProperty(key, value);
        }

        // Keep the chosen base colour authoritative even on novel sites
        // that declare their own !important background rules.
        refreshReaderBackground();
        applyChromeTheme();
        if (st.root.dataset.tone === "light") {
            const shade = `color-mix(in srgb, var(--bg) ${cfg.textShadow}%, transparent)`;
            st.root.style.setProperty("--text-shadow", `0 1px 2px ${shade}, 0 2px 9px ${shade}`);
        }
        Object.assign(st.root.dataset, {
            focus: String(!!cfg.focusMode), indent: String(!!cfg.paragraphIndent), justify: String(!!cfg.justifyText),
            pinned: String(!!cfg.pinControls), progressLine: String(!!cfg.progressLine), floatingButtons: String(cfg.floatingButtons !== false), selectionToolbar: cfg.selectionToolbar === "labels" ? "labels" : "icons",
            panels: cfg.panelStyle === "solid" ? "solid" : "glass"
        });
        st.root.style.setProperty("--cx-glass", clampNumber(Number(cfg.glassOpacity) || 62, 35, 90) + "%");
        st.root.style.setProperty("--cx-dim", clampNumber(Number(cfg.dim) / 100 || 0, 0, 0.7));
        st.root.style.setProperty("--cx-warm", clampNumber(Number(cfg.warmth) / 100 || 0, 0, 1) * 0.6);
        st.audio.volume = effectiveVolume();
        st.audio.playbackRate = Number(cfg.speed) || 1;
        st.root.dataset.overlay = cfg.overlayMode;

        st.root.dataset.textLayout = effectiveTextLayout();
        if(cfg.highlightStyle === "soft") cfg.highlightStyle = "borderless";
        st.root.dataset.highlightStyle = ["borderless", "original"].includes(cfg.highlightStyle) ? cfg.highlightStyle : "borderless";
        st.root.dataset.orientation = cfg.orientation;
        st.root.dataset.navigation = cfg.navigation;
        st.root.dataset.pageNavigator = String(cfg.showPageNavigator);
        st.root.dataset.pageArrangement = ["single","centered","spread"].includes(cfg.pageArrangement) ? cfg.pageArrangement : "single";
        st.root.style.setProperty("--centered-inset", ((100-Number(cfg.centeredPageWidth || 70))/2)+"%");
        resolvePageMargins();
        const marginPrefix=cfg.orientation+'Page';
        st.root.style.setProperty("--page-margin", cfg[marginPrefix+'Side'] + "px");
        st.root.style.setProperty("--page-top", cfg[marginPrefix+'Top'] + "px");
        st.root.style.setProperty("--page-bottom", cfg[marginPrefix+'Bottom'] + "px");
        document.documentElement.style.overflow = cfg.orientation === 'vertical' ? 'hidden' : 'auto';
        if (cfg.orientation === 'vertical') { window.scrollTo(0,0); st.content.scrollTop=0; }
        st.root.style.setProperty('--vertical-spacing',cfg.verticalSpacing);
        st.root.style.setProperty('--vertical-top',cfg.verticalTop+'px');
        st.root.style.setProperty('--vertical-bottom',cfg.verticalBottom+'px');
        // Preserve HSL hue and saturation: above the original HSL lightness,
        // mixing toward white is equivalent to increasing HSL lightness.
        const hex = cfg.foreground.replace(/^#/, '');
        const fullHex = hex.length === 3 ? hex.replace(/./g, c => c+c) : hex;
        let activeForeground = cfg.foreground;
        if (/^[0-9a-f]{6}$/i.test(fullHex)) {
            const rgb = [0,2,4].map(i => parseInt(fullHex.slice(i,i+2),16)/255);
            const luminance = channels => channels.reduce((sum,v,i) =>
                sum + [.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4),0);
            if (luminance(rgb) < .20) {
                let low = 0, high = 1;
                for (let i=0; i<20; i++) {
                    const mid = (low+high)/2;
                    if (luminance(rgb.map(v=>v+(1-v)*mid)) < .20) low=mid;
                    else high=mid;
                }
                activeForeground = '#'+rgb.map(v=>Math.ceil((v+(1-v)*high)*255).toString(16).padStart(2,'0')).join('');
            }
        }
        st.root.style.setProperty('--active-fg',activeForeground);
        syncTheme();
        st.root.dataset.titlePosition = cfg.chapterTitlePosition;
        if (!cfg.showStatus && st.status) {
            clearTimeout(statusHideTimer);
            statusHideTimer = null;
            st.status.style.visibility = 'hidden';
        }
        updateReaderClock();
        updateSceneProgress();
        updateTranscript();
        syncSettingsControls();
        dictionary.refresh();
        if (cfg.navigation === "paginated") refreshPages(); else clearPages();
        navIndicators(); scheduleAnnotationRefresh();
        save();
        if (cfg.pinControls && st.root.dataset.chrome === "off") showChrome();
        ui.ribbonSignature = ""; ui.expandedFor = "";
        syncChrome(); syncWakeLock();
    }

    function readingAnchor() {
        if (st.playing || st.paused) return st.queue[st.index]?.element;
        const x = innerWidth * (cfg.orientation === 'vertical' ? .65 : .5), y = innerHeight * .35;
        let best, distance = Infinity;
        for (const item of st.queue) {
            for (const r of item.element.getClientRects()) {
                if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
                const d = Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));
                if (d < distance) { best = item.element; distance = d; }
            }
        }
        return best || st.queue[st.index]?.element;
    }

    // Shared, opacity-only transition; commit layout immediately so rapid shortcuts
    // always operate on the latest mode rather than an unfinished animation.
    function switchReadingMode(key, value) {
        if (!st.active || cfg[key] === value) return;
        const content = st.content;
        content?.getAnimations?.().filter(a => a.id === 'cnr-layout-mode').forEach(a => a.cancel());
        const anchor = readingAnchor();
        cfg[key] = value;
        applySettings();
        const target = (st.playing || st.paused) ? st.queue[st.index]?.element : anchor;
        scrollToSentence(target, 'instant');
        updateSceneProgress(); updateTranscript();
        if (content && cfg.animateOrientation && !matchMedia('(prefers-reduced-motion: reduce)').matches && typeof content.animate === 'function') {
            const animation = content.animate([{opacity:.28},{opacity:1}], {duration:160,easing:'ease-out'});
            animation.id = 'cnr-layout-mode';
        }
    }
    function switchOrientation(value) { switchReadingMode('orientation', value); }
    function switchNavigation(value) { switchReadingMode('navigation', value); }

    function effectiveTextLayout() { return cfg.navigation === "paginated" ? "classic" : cfg.textLayout; }
    function updateTranscript() {
        if (!st.content || effectiveTextLayout() !== 'transcript') return;
        const vertical=cfg.orientation==='vertical';
        const center = (vertical?innerWidth:innerHeight) / 2;
        for (const node of st.content.querySelectorAll('.cnr-sentence')) {
            const rect = node.getBoundingClientRect();
            if (vertical ? rect.right < -innerWidth || rect.left > innerWidth*2 : rect.bottom < -innerHeight || rect.top > innerHeight*2) continue;
            const distance = Math.min(1, Math.abs((vertical?(rect.left+rect.right)/2:(rect.top+rect.bottom)/2)-center)/Math.max(1,center));
            node.style.setProperty('--cnr-fade', Math.max(.03,cfg.inactiveBrightness/100*(1-distance*cfg.distanceFade/100)));
            node.style.setProperty('--cnr-curve', (cfg.textCurve*distance*distance*.45)+'px');
        }
    }

    // =====================================
    // v1.5 Audio engine
    // =====================================

    let alignment = null;
    let alignmentFrame = 0;
    let paintedElement = null;

    function clearAlignmentPaint() {
        if (paintedElement) {
            paintedElement.textContent = paintedElement.textContent;
            paintedElement.classList.remove("cnr-granular");
            paintedElement = null;
        }
    }

    function stopAlignment() {
        cancelAnimationFrame(alignmentFrame);
        alignmentFrame = 0;
        alignment = null;
        clearAlignmentPaint();
    }

    function beginAlignment(blob, text) {
        const bounds = alignedBoundaries.get(blob) || [];
        alignment = { text, bounds, lastKey: null, element: null };
        alignment.ranges = [];
        for (const b of bounds) {
            if (
                !Number.isFinite(b.start) ||
                !Number.isFinite(b.end) ||
                !Number.isInteger(b.displayStart) ||
                !Number.isInteger(b.displayEnd)
            ) {
                continue;
            }

            if (
                b.displayStart < 0 ||
                b.displayEnd > text.length ||
                b.displayStart >= b.displayEnd
            ) {
                continue;
            }

            alignment.ranges.push({
                ...b,
                at: b.displayStart,
                displayLength: b.displayEnd - b.displayStart
            });
        }
        function tick() {
            if (!alignment || !st.active) return;
            if (st.paused) { alignmentFrame = requestAnimationFrame(tick); return; }
            const a = alignment;
            const item = st.queue[st.index];
            const target = item?.text === a.text ? item.element : null;
            const mode = cfg.highlightMode;
            const t = st.audio.currentTime;
            const b = a.ranges.find(x => t >= x.start && t < x.end);
            let start = b?.at;
            let end = b ? b.at + b.displayLength : undefined;
            if (b && mode === "character") {
                const chars = Array.from(
                    a.text.slice(b.at, b.at + b.displayLength)
                );
                const i = Math.min(chars.length - 1, Math.floor((t-b.start)/Math.max(b.end-b.start, 0.001)*chars.length));
                start += chars.slice(0,i).join("").length;
                end = start + chars[i].length;
            }
            const granular = mode !== "sentence" && a.ranges.length && target;
            const key = `${mode}:${start}:${end}`;
            if (a.element !== target || a.lastKey !== key || (granular && paintedElement !== target)) {
                clearAlignmentPaint();
                if (granular) {
                    target.classList.add("cnr-granular", "cnr-speaking");
                    st.currentElement = target;
                    paintedElement = target;
                    if (b) {
                        const mark = el("span", a.text.slice(start,end));
                        mark.className = "cnr-spoken-word";
                        target.replaceChildren(document.createTextNode(a.text.slice(0,start)), mark, document.createTextNode(a.text.slice(end)));

                    }
                }
                a.element = target;
                a.lastKey = key;
            }
            // Follow the estimated spoken character independently of highlight mode.
            if (b && target && cfg.navigation === 'paginated' && cfg.autoPageTurn && st.playing) {
                const chars = Array.from(a.text.slice(b.at, b.at + b.displayLength));
                const i = Math.max(0, Math.min(chars.length - 1, Math.floor((t-b.start)/Math.max(b.end-b.start, .001)*chars.length)));
                if (chars.length) followPageCharacter(target, b.at + chars.slice(0,i).join('').length, chars[i].length);
            }
            alignmentFrame = requestAnimationFrame(tick);
        }
        if (alignment.ranges.length) tick();
    }

    function clearHighlight() {
        st.currentElement?.classList.remove("cnr-speaking");
        st.currentElement = null;
    }


    let pageExtent=0, leafOffsets=[0], verticalSpreadPacked=false, verticalPageEnds=[];
    function unpackSpread(chapter) {
        for (const leaf of chapter.querySelectorAll(':scope > .cnr-vertical-leaf')) leaf.replaceWith(...leaf.childNodes);
    }
    function packVerticalSpread(chapter, leafWidth, gap) {
        const blocks=[...chapter.children].filter(n=>n.matches('h2,p'));
        const sizes=blocks.map(n=>n.getBoundingClientRect().width + (parseFloat(getComputedStyle(n).marginLeft)||0) + (parseFloat(getComputedStyle(n).marginRight)||0));
        if(leafWidth<40 || sizes.some(w=>w>leafWidth)) return false;
        let leaf=null, used=0;
        blocks.forEach((n,i)=>{
            if(!leaf || used+sizes[i]>leafWidth+.1){
                leaf=el('div'); leaf.className='cnr-vertical-leaf';
                leaf.style.blockSize=leafWidth+'px'; leaf.style.marginBlockEnd=gap+'px';
                chapter.insertBefore(leaf,n); used=0;
            }
            leaf.append(n); used+=sizes[i];
        });
        if([...chapter.querySelectorAll('.cnr-vertical-leaf')].some(n=>n.scrollWidth>n.clientWidth+2)) {unpackSpread(chapter);return false;}
        return true;
    }
    let pageChapter=null, pageOffsets=[0], pageIndex=0, pageBusy=false, pageSignature='', pageAnchor=null;
    function clearPages(){
        pageMotion?.cancel(); cancelRealCurl(); lastShownChapter=null;
        if(st.content) { for(const c of st.content.querySelectorAll('.cnr-chapter')) {unpackSpread(c);c.removeAttribute('data-page-visible');} st.content.style.removeProperty('--spread-scroll-end'); st.content.style.removeProperty('--page-width'); st.content.style.removeProperty('--page-height'); st.content.style.removeProperty('clip-path'); }
        st.root?.querySelector('#cnr-page-nav')?.remove(); st.root?.querySelector('#cnr-spread-seam')?.remove(); pageChapter=null; pageOffsets=[0]; pageIndex=0; pageSignature=''; pageAnchor=null;
    }
    function refreshPages(target=null, chapterTurn=0){
        const result=withStablePageGeometry(()=>measurePages(target, chapterTurn));
        scheduleAnnotationRefresh(); return result;
    }
    function measurePages(target=null, chapterTurn=0){
        if(!st.active || !st.content || cfg.navigation!=='paginated')return;
        if((realCurl&&!target&&!chapterTurn)||(curlHeld()&&!curlSilent))return;
        const chapters=[...st.content.querySelectorAll('.cnr-chapter')]; if(!chapters.length)return;
        const chapter=target?.closest('.cnr-chapter') || (chapters.includes(pageChapter)?pageChapter:chapters[0]);
        const anchor=target || (chapter===pageChapter?pageAnchor:null);
        // Capture the outgoing spread before changing chapter visibility or scroll geometry.
        const crossing=!!lastShownChapter && lastShownChapter!==chapter;
        const animateCrossing=crossing && (!!chapterTurn || (!!target && st.playing));
        let transition=null;
        if(crossing){
            cancelRealCurl(); pageMotion?.cancel();
            const delta=chapterTurn || Math.sign(chapters.indexOf(chapter)-chapters.indexOf(lastShownChapter)) || 1;
            transition={delta, old:null};
            if(animateCrossing && !curlSilent && curlAvailable()){
                try{transition.old=captureCurlPage(st.content);}catch(e){console.warn('CNR chapter curl capture:',e);}
            }
        }
        pageChapter=chapter;
        for(const c of chapters)c.dataset.pageVisible=String(c===chapter);
        const c=st.content, vertical=cfg.orientation==='vertical';
        const width=c.clientWidth, height=c.clientHeight;
        const spread=cfg.pageArrangement==='spread';
        const gutter=spread?Math.max(0,Math.min(width-80,Number(cfg[cfg.orientation+'PageGutter']))):0;
        const leafWidth=spread?(width-gutter)/2:width;
        c.style.setProperty("--leaf-width",leafWidth+"px");
        c.style.setProperty("--leaf-gap",gutter+"px");
        if(!width || !height)return;
        c.style.setProperty('--page-width',width+'px'); c.style.setProperty('--page-height',height+'px');
        const sig=[chapter.dataset.url,vertical,width,height,cfg.size,cfg.font,cfg.line,cfg.verticalSpacing,cfg.horizontalParagraphSpacing,cfg.verticalParagraphSpacing,cfg.letterSpacing,effectiveTextLayout(),gutter,cfg[cfg.orientation+'PageSide'],cfg[cfg.orientation+'PageTop'],cfg[cfg.orientation+'PageBottom'],cfg.pageArrangement,cfg.centeredPageWidth,cfg.verticalTop,cfg.verticalBottom,cfg.paragraphIndent,cfg.justifyText,cfg.pinControls,chapter.textContent].join('|');
        if(sig!==pageSignature){
            pageMotion?.cancel(); cancelRealCurl();
            pageSignature=sig; for(const ch of chapters)unpackSpread(ch); verticalSpreadPacked=false; c.style.removeProperty('--spread-scroll-end'); c.scrollLeft=0; c.scrollTop=0;
            const extent=c.scrollWidth; pageExtent=extent; pageOffsets=[0]; verticalPageEnds=[];
            if(vertical && spread && packVerticalSpread(chapter,leafWidth,gutter)) {
                verticalSpreadPacked=true;
                const leaves=[...chapter.querySelectorAll(':scope > .cnr-vertical-leaf')];
                const stride=leafWidth+gutter;
                pageOffsets=leaves.map((_,i)=>i*stride);
                pageExtent=(leaves.length-1)*stride+leafWidth;
            }else if(vertical){
                const right=c.getBoundingClientRect().right;
                const columns=[];
                for(const n of chapter.querySelectorAll('h2,.cnr-sentence,.cnr-silent')) {
                    const range=document.createRange(); range.selectNodeContents(n);
                    for(const r of [...n.getClientRects(), ...range.getClientRects()]) if(r.width>0) columns.push([right-r.right,right-r.left]);
                }
                columns.sort((a,b)=>a[0]-b[0]);
                const merged=[];
                for(const col of columns){const last=merged.at(-1);if(last && col[0]<last[1]-.5){last[1]=Math.max(last[1],col[1]);}else merged.push(col.slice());}
                const capacity=(spread?width/2:leafWidth)-8;
                pageOffsets=[]; let start=null, lastEnd=0;
                for(const col of merged){
                    if(start===null || (col[1]>start+capacity && col[0]>start+1)){
                        if(start!==null) verticalPageEnds.push(lastEnd+2);
                        start=Math.max(0,Math.floor(col[0]-3)); pageOffsets.push(start);
                    }
                    lastEnd=col[1];
                }
                if(start!==null) verticalPageEnds.push(lastEnd+2);
                if(!pageOffsets.length) pageOffsets=[0];
                pageExtent=Math.max(0,lastEnd+2);
            }else {
                const stride=leafWidth+gutter;
                for(let x=stride;x<extent-2;x+=stride)pageOffsets.push(x);
            }
            leafOffsets=[...new Set(pageOffsets)];
            pageOffsets=spread?leafOffsets.filter((_,i)=>i%2===0):leafOffsets.slice();
            // Reserve scroll space for the empty right leaf without counting it as content.
            if(!vertical && spread && leafOffsets.length%2===1){
                c.style.setProperty('--spread-scroll-end', Math.ceil(pageOffsets.at(-1)+width-1)+'px');
            }
        }
        let index=Math.min(pageIndex,pageOffsets.length-1);
        if(anchor?.isConnected && anchor.closest('.cnr-chapter')===chapter){
            const r=(anchor.querySelector('.cnr-spoken-word')||anchor).getClientRects()[0], box=c.getBoundingClientRect();
            if(r){const pos=vertical?box.right-(r.left+r.right)/2-c.scrollLeft:(r.left+r.right)/2-box.left+c.scrollLeft;index=0;for(let i=1;i<pageOffsets.length;i++)if(pageOffsets[i]<=pos)index=i;}
        }
        if(chapterTurn) index=chapterTurn<0?pageOffsets.length-1:0;
        showPage(index, !!chapterTurn || (!!target && st.playing), transition);
    }
    let pageMotion=null, lastShownChapter=null;
    function withStablePageGeometry(fn){
        const motion=pageMotion;
        if(!motion || motion.playState!=='running') return fn();
        const time=motion.currentTime;
        motion.currentTime=motion.effect.getComputedTiming().endTime;
        try{return fn();}finally{if(pageMotion===motion && motion.playState!=='idle') motion.currentTime=time;}
    }

    // Rasterize only visible glyphs once; the animation never changes live text geometry.
    let realCurl=null;
    function cancelRealCurl(){
        if(!realCurl)return;
        cancelAnimationFrame(realCurl.frame);
        realCurl.content.style.maskImage=realCurl.previousMask;
        realCurl.canvas.remove(); realCurl=null; st.root?.classList.remove('cx-curling');
    }
    const verticalCurlForms = new Map(Object.entries({
        '「':'﹁','」':'﹂','『':'﹃','』':'﹄','（':'︵','）':'︶',
        '〔':'︹','〕':'︺','【':'︻','】':'︼','《':'︽','》':'︾',
        '〈':'︿','〉':'﹀','｛':'︷','｝':'︸','［':'﹇','］':'﹈',
        '…':'︙','‥':'︰','—':'︱','–':'︲','！':'︕','？':'︖',
        '：':'︓','；':'︔','，':'︐','、':'︑','。':'︒'
    }));
    function captureCurlPage(c){
        const box=c.getBoundingClientRect(), w=Math.round(box.width), h=Math.round(box.height);
        if(w<40||h<40)return null;
        const scale=Math.min(devicePixelRatio||1,1.5,2048/Math.max(w,h));
        const canvas=document.createElement('canvas');canvas.width=Math.ceil(w*scale);canvas.height=Math.ceil(h*scale);
        const ctx=canvas.getContext('2d');if(!ctx)return null;
        ctx.scale(scale,scale);
        // Keep the scene (wallpaper, theme and overlay) stationary. Only glyphs
        // and their highlights belong to the moving texture.
        const clip=getComputedStyle(c).clipPath.match(/inset\(([^)]+)\)/);
        const edges=clip?clip[1].split(/\s+/).map(parseFloat):[0,0,0,0];
        const left=box.left+(edges[3]||0),right=box.right-(edges[1]||0);
        ctx.save();ctx.beginPath();ctx.rect(left-box.left,0,right-left,h);ctx.clip();
        const chapter=c.querySelector('.cnr-chapter[data-page-visible="true"]');if(!chapter)return null;annotationRanges();
        const range=document.createRange();
        for(const n of chapter.querySelectorAll('h2,.cnr-sentence,.cnr-silent')){
            if(![...n.getClientRects()].some(r=>r.right>left&&r.left<right&&r.bottom>box.top&&r.top<box.bottom))continue;
            const walker=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let node;
            while((node=walker.nextNode())){
                const style=getComputedStyle(node.parentElement);ctx.font=`${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
                ctx.textAlign='center';ctx.textBaseline='middle';let offset=0;
                const shadows=(style.textShadow.match(/(?:rgba?\([^)]*\)|[^,])+/g)||[]).map(part=>{
                    const color=part.match(/rgba?\([^)]*\)|#[0-9a-f]+/i);
                    const lengths=(part.replace(color?.[0]||'', '').match(/-?[\d.]+px/g)||[]).map(parseFloat);
                    return color&&lengths.length>=2?{color:color[0],x:lengths[0],y:lengths[1],blur:lengths[2]||0}:null;
                }).filter(Boolean);
                const stroke=parseFloat(style.webkitTextStrokeWidth)||0;
                const vertical=style.writingMode.startsWith('vertical');
                for(const glyph of node.data){range.setStart(node,offset);offset+=glyph.length;range.setEnd(node,offset);const r=range.getBoundingClientRect();
                    if(r.right<=left||r.left>=right||r.bottom<=box.top||r.top>=box.bottom||!r.width||!r.height)continue;
                    const x=r.left-box.left,y=r.top-box.top;
                    if(style.backgroundColor!=='rgba(0, 0, 0, 0)'&&style.backgroundColor!=='transparent'){ctx.fillStyle=style.backgroundColor;ctx.fillRect(x,y,r.width,r.height);}
                    ctx.fillStyle=style.color;
                    let gx=x+r.width/2,gy=y+r.height/2;
                    const rendered=vertical && style.textOrientation!=='sideways' ? (verticalCurlForms.get(glyph)||glyph) : glyph;
                    const sideways=vertical && (style.textOrientation==='sideways' || (style.textOrientation!=='upright' && rendered===glyph && /^[\x21-\x7e]$/.test(glyph)));
                    if(sideways){ctx.save();ctx.translate(gx,gy);ctx.rotate(Math.PI/2);gx=gy=0;}
                    for(const sh of [...shadows].reverse()){
                        ctx.shadowColor=sh.color;ctx.shadowOffsetX=sh.x*scale;ctx.shadowOffsetY=sh.y*scale;ctx.shadowBlur=sh.blur*scale;
                        ctx.fillText(rendered,gx,gy);
                    }
                    ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;
                    if(stroke){ctx.lineWidth=stroke;ctx.strokeStyle=style.webkitTextStrokeColor;ctx.lineJoin='round';ctx.strokeText(rendered,gx,gy);}
                    ctx.fillText(rendered,gx,gy);
                    if(sideways)ctx.restore();
                }
            }
        }
        if(cfg.annotationStyle!=='hidden' && window.CSS?.highlights){
            for(let i=0;i<5;i++){const group=CSS.highlights.get('cnr-annotation-'+i);if(!group)continue;ctx.fillStyle=ctx.strokeStyle=annotationInk(i);ctx.lineWidth=2;ctx.lineCap=cfg.annotationStyle==='dotted'?'round':'butt';ctx.setLineDash(cfg.annotationStyle==='dotted'?[0.5,4]:[]);
                for(const r of group){if(!chapter.contains(r.startContainer))continue;for(const q of r.getClientRects()){if(q.right<=left||q.left>=right||q.bottom<=box.top||q.top>=box.bottom)continue;const x=q.left-box.left,y=q.top-box.top;if(cfg.annotationStyle==='highlight')ctx.fillRect(x,y,q.width,q.height);else{ctx.beginPath();if(cfg.orientation==='vertical'){ctx.moveTo(x+2,y+1);ctx.lineTo(x+2,y+q.height-1);}else{ctx.moveTo(x+1,y+q.height-2);ctx.lineTo(x+q.width-1,y+q.height-2);}ctx.stroke();}}}
            }ctx.setLineDash([]);
        }
        ctx.restore();return {canvas,box,w,h,scale};
    }
    // =====================================
    // Page curl for the double-page spread
    // The sheet folds along the line halfway between where its corner was and
    // where it is held now, rounded by a narrow cylinder. Pulling it back
    // undoes the turn. Everything is drawn on one canvas above the live text,
    // which is masked while the sheet is in the air.
    // =====================================

    let curlDrag = null, curlSettle = null;
    const CURL_STRIPS = 11;

    const curlAvailable = () => cfg.navigation === "paginated" && cfg.pageArrangement === "spread"
        && cfg.pageAnimation === "realistic" && !matchMedia("(prefers-reduced-motion: reduce)").matches;

    // A page is in the reader's hand: nothing else may turn or re-measure it.
    const curlHeld = () => !!realCurl && realCurl.held === true;

    function curlPaperColour() {
        const channels = hex => /^#[0-9a-f]{6}$/i.test(hex) ? [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) : null;
        const back = channels(cfg.background) || [24, 26, 30], ink = channels(cfg.foreground) || [230, 230, 230];
        const tint = relativeLuminance(cfg.background) > 0.35 ? 0.035 : 0.13;
        return back.map((value, i) => Math.round(value * (1 - tint) + ink[i] * tint)).join(",");
    }

    // Paper cannot stretch, so the held corner stays within reach of both ends of the spine.
    function curlConstrain(sheet, x, y) {
        for (let pass = 0; pass < 3; pass++) {
            for (const spineY of [0, sheet.h]) {
                const reach = Math.hypot(sheet.corner.x - sheet.mid, sheet.corner.y - spineY);
                const distance = Math.hypot(x - sheet.mid, y - spineY);
                if (distance > reach) {
                    x = sheet.mid + (x - sheet.mid) * reach / distance;
                    y = spineY + (y - spineY) * reach / distance;
                }
            }
        }
        return { x, y };
    }

    // How far the turn has come: 0 lying flat, 1 landed on the other side.
    function curlProgress(sheet, held = sheet.point) {
        return clampNumber(sheet.side * (sheet.corner.x - held.x) / sheet.w, 0, 1);
    }

    function curlClip(points, value, limit, keepAbove) {
        const out = [];
        for (let i = 0; i < points.length; i++) {
            const a = points[i], b = points[(i + 1) % points.length];
            const da = (value(a) - limit) * (keepAbove ? 1 : -1), db = (value(b) - limit) * (keepAbove ? 1 : -1);
            if (da >= 0) out.push(a);
            if (da * db < 0) {
                const t = da / (da - db);
                out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
            }
        }
        return out;
    }

    function curlPath(ctx, points) {
        ctx.beginPath();
        points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
        ctx.closePath();
    }

    function curlPaint(sheet) {
        const { ctx, w, h, mid, side, corner, scale, origin, before, after } = sheet;
        const held = sheet.point;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, sheet.canvas.width, sheet.canvas.height);
        ctx.setTransform(scale, 0, 0, scale, origin.x * scale, origin.y * scale);

        const left = side > 0 ? mid : 0, right = side > 0 ? w : mid;
        const page = [[left, 0], [right, 0], [right, h], [left, h]];
        const drawPage = image => ctx.drawImage(image, 0, 0, w, h);
        const within = (points, paint) => {
            if (points.length < 3) return;
            ctx.save();
            curlPath(ctx, points);
            ctx.clip();
            paint();
            ctx.restore();
        };
        // The facing page lies still until the sheet covers it.
        within([[w - right, 0], [w - left, 0], [w - left, h], [w - right, h]], () => drawPage(before));

        const dx = corner.x - held.x, dy = corner.y - held.y, length = Math.hypot(dx, dy);
        if (length < 1) { within(page, () => drawPage(before)); return; }
        const nx = dx / length, ny = dy / length;
        const t = curlProgress(sheet), lift = Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, t)));
        // Roll radius: widest mid-turn, flat at both ends, never past the spine.
        const room = Math.min(...[0, h].map(y => (corner.x - mid) * nx + (corner.y - y) * ny));
        const radius = Math.max(0.01, Math.min((w / 2) * 0.12 * Math.pow(Math.sin(Math.PI * t), 0.8),
            length / Math.PI, (2 * room - length) / Math.PI));
        const reach = (length + Math.PI * radius) / 2;
        const fx = corner.x - nx * reach, fy = corner.y - ny * reach;
        const along = p => (p[0] - fx) * nx + (p[1] - fy) * ny;
        const band = (from, to) => curlClip(curlClip(page, along, from, true), along, to, false);
        const roll = Math.PI * radius;
        // Where a point that is s past the fold appears, measured the same way.
        const seen = s => s <= 0 ? s : s < roll ? radius * Math.sin(s / radius) : roll - s;
        const far = 4 * (w + h);

        // The page underneath, in the shadow of the lifted sheet.
        const revealed = band(0, far);
        within(revealed, () => {
            drawPage(after);
            const from = radius * 0.5, to = radius + 26 + Math.min(110, length * 0.14);
            const shade = ctx.createLinearGradient(fx + nx * from, fy + ny * from, fx + nx * to, fy + ny * to);
            shade.addColorStop(0, `rgba(0,0,0,${0.46 * lift})`);
            shade.addColorStop(0.45, `rgba(0,0,0,${0.15 * lift})`);
            shade.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = shade;
            ctx.fillRect(-far, -far, 2 * far, 2 * far);
        });
        within(curlClip(page, along, 0, false), () => drawPage(before));
        // The gutter dips a little while a sheet is moving.
        const gutter = ctx.createLinearGradient(mid - 22, 0, mid + 22, 0);
        gutter.addColorStop(0, "rgba(0,0,0,0)");
        gutter.addColorStop(0.5, `rgba(0,0,0,${0.2 * lift})`);
        gutter.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gutter;
        ctx.fillRect(mid - 22, 0, 44, h);

        // Paper fades out as the sheet settles, so landing does not flash.
        const solid = 0.98 * Math.min(1, (1 - t) / 0.12);
        const paper = `rgba(${sheet.paper},${solid})`;

        // Outline of the turned-over part, for its shadow and to hide what is under it.
        const turned = band(roll / 2, far);
        if (turned.length > 2) {
            const outline = [];
            turned.forEach((a, i) => {
                const b = turned[(i + 1) % turned.length];
                for (let k = 0; k < 14; k++) {
                    const x = a[0] + (b[0] - a[0]) * k / 14, y = a[1] + (b[1] - a[1]) * k / 14;
                    const s = along([x, y]), shift = seen(s) - s;
                    outline.push([x + nx * shift, y + ny * shift]);
                }
            });
            ctx.save();
            ctx.shadowColor = `rgba(0,0,0,${0.55 * lift})`;
            ctx.shadowBlur = (12 + 34 * lift) * scale;
            ctx.shadowOffsetX = -nx * 7 * lift * scale;
            ctx.shadowOffsetY = (-ny * 7 + 3) * lift * scale;
            ctx.fillStyle = "#000";
            curlPath(ctx, outline);
            ctx.fill();
            ctx.restore();
            ctx.save();
            ctx.globalCompositeOperation = "destination-out";
            ctx.fillStyle = "#000";
            curlPath(ctx, outline);
            ctx.fill();
            ctx.restore();
        }

        // Draws one slice of the sheet, squeezed along the fold normal from [a, b] to its place on the roll.
        const slice = (a, b, back, shade, light) => {
            const points = band(a - 0.6, b + 0.6);
            if (points.length < 3) return;
            const beta = (seen(b) - seen(a)) / (b - a), alpha = seen(a) - beta * a;
            const k = beta - 1, offset = alpha - k * (fx * nx + fy * ny);
            ctx.save();
            ctx.transform(1 + k * nx * nx, k * nx * ny, k * nx * ny, 1 + k * ny * ny, offset * nx, offset * ny);
            curlPath(ctx, points);
            ctx.clip();
            ctx.fillStyle = paper;
            ctx.fill();
            if (back) {
                // The reverse carries the incoming facing page, with a hint of show-through.
                ctx.save();
                ctx.transform(-1, 0, 0, 1, 2 * mid, 0);
                drawPage(after);
                ctx.restore();
                ctx.globalAlpha = 0.05 * lift;
                drawPage(before);
                ctx.globalAlpha = 1;
            } else drawPage(before);
            if (shade > 0.004) { ctx.fillStyle = `rgba(0,0,0,${shade})`; ctx.fill(); }
            if (light > 0.004) { ctx.fillStyle = `rgba(255,255,255,${light})`; ctx.fill(); }
            ctx.restore();
        };
        const step = roll / 2 / CURL_STRIPS;
        if (radius > 0.5) {
            for (let i = 0; i < CURL_STRIPS; i++) {
                const angle = (i + 0.5) * step / radius;
                slice(i * step, (i + 1) * step, false, 0.34 * lift * Math.sin(angle) ** 2, 0);
            }
            for (let i = 0; i < CURL_STRIPS; i++) {
                const angle = (i + 0.5) * step / radius; // measured from the edge of the roll
                slice(roll / 2 + i * step, roll / 2 + (i + 1) * step, true,
                    0.3 * lift * Math.cos(angle) ** 3, 0.11 * lift * Math.sin(2 * angle));
            }
        }
        // A fine edge separates the turned sheet from what lies beneath.
        if (turned.length > 2) {
            const edge = turned.map(p => { const s = along(p), move = seen(s) - s; return [p[0] + nx * move, p[1] + ny * move]; });
            ctx.strokeStyle = `rgba(${sheet.edge},${0.2 * Math.min(1, (1 - t) / 0.12)})`;
            ctx.lineWidth = 1;
            for (let i = 0; i < turned.length; i++) {
                const j = (i + 1) % turned.length;
                // Only the free edges: not the fold, which the shading describes.
                if (along(turned[i]) < roll || along(turned[j]) < roll) continue;
                ctx.beginPath();
                ctx.moveTo(edge[i][0], edge[i][1]);
                ctx.lineTo(edge[j][0], edge[j][1]);
                ctx.stroke();
            }
        }
        // The flat part of the turned sheet.
        const flat = band(roll - 0.6, far);
        if (flat.length > 2) {
            slice(roll, far, true, 0, 0);
            const shift = p => { const s = along(p), move = roll - 2 * s; return [p[0] + nx * move, p[1] + ny * move]; };
            within(flat.map(shift), () => {
                const shade = ctx.createLinearGradient(fx, fy, fx - nx * 70, fy - ny * 70);
                shade.addColorStop(0, `rgba(0,0,0,${0.1 * lift})`);
                shade.addColorStop(0.35, `rgba(255,255,255,${0.04 * lift})`);
                shade.addColorStop(1, "rgba(0,0,0,0)");
                ctx.fillStyle = shade;
                ctx.fillRect(-far, -far, 2 * far, 2 * far);
            });
        }
    }

    // "before" is the captured spread being left; the live content already shows the new one.
    function createCurl(before, content, side, grabY) {
        let after;
        try { after = captureCurlPage(content); } catch { return null; }
        if (!after) return null;
        const { w, h, box, scale } = before;
        const canvas = document.createElement("canvas");
        canvas.id = "cnr-curl-canvas";
        // Covers the window: a lifted corner may reach past the page.
        canvas.width = Math.round(innerWidth * scale);
        canvas.height = Math.round(innerHeight * scale);
        canvas.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:3;";
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;
        let y = clampNumber(grabY ?? h * 0.9, 0, h);
        if (y < h * 0.2) y = 0; else if (y > h * 0.8) y = h;
        const sheet = {
            canvas, ctx, content, frame: 0, held: false, previousMask: content.style.maskImage,
            w, h, mid: w / 2, side, scale, origin: { x: box.left, y: box.top }, before: before.canvas, after: after.canvas,
            corner: { x: side > 0 ? w : 0, y }, paper: curlPaperColour(),
            edge: relativeLuminance(cfg.background) > 0.35 ? "0,0,0" : "255,255,255"
        };
        sheet.point = { ...sheet.corner };
        st.root.append(canvas);
        realCurl = sheet;
        content.style.maskImage = "linear-gradient(transparent,transparent)";
        curlPaint(sheet);
        return sheet;
    }

    // The path a page follows when it turns by itself.
    function curlArc(sheet, p) {
        const upwards = sheet.corner.y > sheet.h / 2 ? -1 : 1;
        return curlConstrain(sheet, sheet.corner.x - sheet.side * p * sheet.w,
            sheet.corner.y + upwards * Math.sin(Math.PI * p) * sheet.h * 0.1);
    }

    // Lets go of the sheet: it lands on the far side or falls back where it came from.
    function curlRelease(turn, commit, duration, ease = t => 1 - (1 - t) ** 3) {
        const sheet = turn.sheet;
        turn.commit = commit;
        sheet.held = false;
        st.root.classList.remove("cx-curling");
        curlSettle = turn;
        const from = { ...sheet.point };
        const to = { x: commit ? sheet.corner.x - sheet.side * sheet.w : sheet.corner.x, y: sheet.corner.y };
        const travel = Math.abs(to.x - from.x) / sheet.w;
        const base = clampNumber(Number(cfg.pageAnimationDuration) || 450, 150, 1000);
        const time = duration || Math.max(160, base * 1.25 * Math.sqrt(travel));
        const arc = (sheet.corner.y > sheet.h / 2 ? -1 : 1) * sheet.h * 0.05 * travel;
        const start = performance.now();
        const tick = now => {
            if (realCurl !== sheet) { if (curlSettle === turn) curlSettle = null; return; }
            const t = clampNumber((now - start) / time, 0, 1), e = ease(t);
            sheet.point = curlConstrain(sheet, from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e + Math.sin(Math.PI * e) * arc);
            curlPaint(sheet);
            if (t < 1) { sheet.frame = requestAnimationFrame(tick); return; }
            curlSettle = null;
            cancelRealCurl();
            if (!commit) curlRestore(turn);
        };
        sheet.frame = requestAnimationFrame(tick);
    }

    // Puts the reader back on the page a cancelled turn started from.
    function curlRestore(turn) {
        if (!turn.origin || !st.active || pageChapter !== turn.chapter || pageIndex !== turn.to) return;
        if (turn.origin.chapter !== turn.chapter) {
            curlQuietly(() => refreshPages(turn.origin.anchor));
        }
        curlQuietly(() => showPage(turn.origin.page, false));
    }

    let curlSilent = false;
    function curlQuietly(change) {
        const before = curlSilent;
        curlSilent = true;
        try { return change(); } finally { curlSilent = before; }
    }

    // A page turned by key, button or narration. It can still be caught in the air.
    function runRealCurl(before, content, direction, duration, from) {
        if (!before) return false;
        const sheet = createCurl(before, content, direction > 0 ? 1 : -1, before.h);
        if (!sheet) return false;
        const turn = {
            sheet, chapter: pageChapter, to: pageIndex,
            origin: from === undefined ? null : { chapter: pageChapter, page: from },
            delta: direction * (cfg.orientation === "vertical" ? -1 : 1), p: 0
        };
        const total = clampNumber(duration * 1.35, 200, 1300);
        const start = performance.now();
        curlSettle = turn;
        turn.commit = true;
        const tick = now => {
            if (realCurl !== sheet) { if (curlSettle === turn) curlSettle = null; return; }
            const t = clampNumber((now - start) / total, 0, 1);
            sheet.point = curlArc(sheet, (1 - Math.cos(Math.PI * t)) / 2);
            curlPaint(sheet);
            if (t < 1) { sheet.frame = requestAnimationFrame(tick); return; }
            curlSettle = null;
            cancelRealCurl();
        };
        sheet.frame = requestAnimationFrame(tick);
        return true;
    }

    // ---------- Holding the page ----------

    // Finishes a falling page at once, before something else changes the page.
    function interruptSettle() {
        const turn = curlSettle;
        curlSettle = null;
        if (!turn || realCurl !== turn.sheet) return;
        cancelRealCurl();
        if (!turn.commit) curlRestore(turn);
    }

    // Picks up a page. delta is the reading direction; grabY is in window coordinates.
    function beginDrag(delta, grabY) {
        if (pageBusy || !pageChapter || !curlAvailable()) return null;
        curlDrag = null;
        const origin = { chapter: pageChapter, page: pageIndex, anchor: pageAnchor };
        const to = pageIndex + delta;
        const inside = to >= 0 && to < pageOffsets.length;
        let next = null;
        if (!inside) {
            const chapters = [...st.content.querySelectorAll(".cnr-chapter")];
            next = chapters[chapters.indexOf(pageChapter) + delta]?.querySelector(".cnr-sentence");
            if (!next || !origin.anchor) return null;
        }
        cancelRealCurl();
        pageMotion?.cancel();
        let before;
        try { before = captureCurlPage(st.content); } catch { return null; }
        if (!before) return null;
        curlQuietly(() => inside ? showPage(to, false) : refreshPages(next, delta));
        const side = delta * (cfg.orientation === "vertical" ? -1 : 1);
        const sheet = createCurl(before, st.content, side, grabY === undefined ? undefined : grabY - before.box.top);
        const turn = sheet && { sheet, origin, chapter: pageChapter, to: pageIndex, delta, p: 0, trail: [] };
        if (!turn) {
            curlQuietly(() => inside ? showPage(origin.page, false) : refreshPages(origin.anchor));
            return null;
        }
        sheet.held = true;
        turn.base = { ...sheet.corner };
        st.root.classList.add("cx-curling");
        return curlDrag = turn;
    }

    // Catches a falling page where it is.
    function catchDrag() {
        const turn = curlSettle;
        if (!turn || !turn.origin || realCurl !== turn.sheet) return null;
        curlSettle = null;
        cancelAnimationFrame(turn.sheet.frame);
        turn.sheet.held = true;
        turn.base = { ...turn.sheet.point };
        turn.p = curlProgress(turn.sheet);
        turn.trail = [];
        st.root.classList.add("cx-curling");
        return curlDrag = turn;
    }

    function curlTrack(turn, point) {
        const sheet = turn.sheet;
        sheet.point = point;
        turn.p = curlProgress(sheet);
        const now = performance.now();
        (turn.trail ||= []).push([now, turn.p]);
        while (turn.trail.length > 2 && now - turn.trail[0][0] > 110) turn.trail.shift();
        if (turn.pending) return;
        turn.pending = true;
        sheet.frame = requestAnimationFrame(() => {
            turn.pending = false;
            if (realCurl === sheet) curlPaint(sheet);
        });
    }

    function curlActiveDrag() {
        if (curlDrag && realCurl !== curlDrag.sheet) curlDrag = null;
        return curlDrag;
    }

    // The sheet follows the finger or mouse exactly: dx and dy are its movement since the grab.
    function moveDrag(dx, dy) {
        const turn = curlActiveDrag();
        if (turn) curlTrack(turn, curlConstrain(turn.sheet, turn.base.x + dx, turn.base.y + dy));
    }

    // Trackpads give a distance rather than a position.
    function seekDrag(progress) {
        const turn = curlActiveDrag();
        if (turn) curlTrack(turn, curlArc(turn.sheet, clampNumber(progress, 0, 1)));
    }

    // A quick flick decides the matter; otherwise the page falls to the nearer side.
    function curlWouldCommit() {
        const turn = curlActiveDrag();
        if (!turn) return false;
        const trail = turn.trail || [], last = trail.at(-1);
        if (last && trail.length > 1 && performance.now() - last[0] < 90) {
            const speed = (last[1] - trail[0][1]) / Math.max(16, last[0] - trail[0][0]);
            if (speed > 0.0007 && turn.p > 0.06) return true;
            if (speed < -0.0004) return false;
        }
        return turn.p >= (Number(cfg.gestureCommit) || 50) / 100;
    }

    function finishDrag(commit) {
        const turn = curlActiveDrag();
        curlDrag = null;
        if (turn) curlRelease(turn, commit);
        else st.root?.classList.remove("cx-curling");
    }

    // ---------- The edges that can be picked up ----------

    function curlGripAt(x, y) {
        if (!st.active || !st.content || !pageChapter || !curlAvailable()) return null;
        const box = st.content.getBoundingClientRect();
        if (y < box.top || y > box.bottom) return null;
        const edge = clampNumber(box.width * 0.1, 56, 130);
        const side = x >= box.right - edge ? 1 : x <= box.left + edge ? -1 : 0;
        if (!side) return null;
        const delta = side * (cfg.orientation === "vertical" ? -1 : 1);
        const to = pageIndex + delta;
        if (to < 0 || to >= pageOffsets.length) {
            const chapters = [...st.content.querySelectorAll(".cnr-chapter")];
            if (!chapters[chapters.indexOf(pageChapter) + delta] && !(delta > 0 && st.next)) return null;
        }
        return { side, delta, box };
    }

    // A folded corner marks the edge under the mouse as something to pick up.
    function curlHover(grip) {
        if (!st.root) return;
        let corner = st.root.querySelector("#cnr-curl-grip");
        st.root.classList.toggle("cx-curl-grip", !!grip);
        if (!grip) { corner?.remove(); return; }
        if (!corner) {
            corner = el("div");
            corner.id = "cnr-curl-grip";
            st.root.append(corner);
        }
        corner.dataset.side = grip.side > 0 ? "right" : "left";
        corner.style.left = (grip.side > 0 ? grip.box.right - 46 : grip.box.left) + "px";
        corner.style.top = (grip.box.bottom - 46) + "px";
    }


    function runLightPageTurn(c,direction,duration){
        const spread=cfg.pageArrangement==='spread';
        const angle=spread?12:24;
        const distance=spread?12:24;
        const origin=spread?'50% 50%':(direction>0?'0% 50%':'100% 50%');
        pageMotion=c.animate([
            {transformOrigin:origin,transform:`perspective(1800px) translateX(${direction*distance}px) rotateY(${direction*angle}deg)`,opacity:.82},
            {transformOrigin:origin,transform:'none',opacity:1}
        ],{duration:Math.min(duration,320),easing:'cubic-bezier(.2,.7,.25,1)'});
    }

    function showPage(index, animate=true, transition=null){
        if(!st.content || !pageChapter)return;
        const previous=pageIndex;
        if(curlSilent)animate=false;
        pageIndex=Math.max(0,Math.min(index,pageOffsets.length-1));
        const changed=!!lastShownChapter && (lastShownChapter!==pageChapter || previous!==pageIndex);
        lastShownChapter=pageChapter;
        const c=st.content, vertical=cfg.orientation==='vertical';
        const wantsCurl=changed && animate && curlAvailable();
        let oldCurl=null;
        if(changed){cancelRealCurl();pageMotion?.cancel();if(wantsCurl){try{oldCurl=transition?transition.old:captureCurlPage(c);}catch(e){console.warn('CNR curl capture:',e);}}}
        c.scrollTo({left:(vertical?-1:1)*pageOffsets[pageIndex],top:0,behavior:'instant'});
        // Logical page intervals are disjoint even when the browser clamps scrolling.
        const start=pageOffsets[pageIndex], end=verticalSpreadPacked?Math.min(pageExtent,start+c.clientWidth):(vertical && verticalPageEnds.length ? verticalPageEnds[Math.min(verticalPageEnds.length-1, cfg.pageArrangement==='spread'?pageIndex*2+1:pageIndex)] : (pageOffsets[pageIndex+1] ?? pageExtent));
        const actual=Math.abs(c.scrollLeft), width=c.clientWidth;
        const leading=Math.max(0,start-actual), trailing=Math.max(0,actual+width-end);
        c.style.clipPath=vertical?`inset(0px ${leading}px 0px ${trailing}px)`:`inset(0px ${trailing}px 0px ${leading}px)`;
        const box=c.getBoundingClientRect();
        for(const [key,value] of Object.entries({left:box.left,right:innerWidth-box.right,top:box.top,bottom:innerHeight-box.bottom})) st.root.style.setProperty('--page-panel-'+key,Math.max(0,value-12)+'px');
        const visibleLeft=box.left+(vertical?trailing:leading), visibleRight=box.right-(vertical?leading:trailing);
        pageAnchor=[...pageChapter.querySelectorAll('.cnr-sentence')].find(n=>[...n.getClientRects()].some(r=>r.right>visibleLeft+2&&r.left<visibleRight-2&&r.bottom>box.top&&r.top<box.bottom))||null;
        let nav=st.root.querySelector('#cnr-page-nav');
        if(!nav){nav=el('div');nav.id='cnr-page-nav';const left=button(nav,'‹',()=>turnPage(cfg.orientation==='vertical'?1:-1));left.title='Turn left';const count=el('span');count.className='cnr-page-count';nav.append(count);const right=button(nav,'›',()=>turnPage(cfg.orientation==='vertical'?-1:1));right.title='Turn right';st.root.append(nav);}
        const count=nav.querySelector('.cnr-page-count');
        const spread=cfg.pageArrangement==='spread';
        const first=pageIndex*2+1, last=Math.min(first+1,leafOffsets.length);
        count.textContent=spread?`${first}${last>first?'–'+last:''} / ${leafOffsets.length}`:`${pageIndex+1} / ${pageOffsets.length}`;count.hidden=!cfg.showPageNumber; nav.hidden=!cfg.showPageNavigator;
        let seam=st.root.querySelector('#cnr-spread-seam');
        if(!seam){seam=el('div');seam.id='cnr-spread-seam';st.root.append(seam);}
        const middle=leafOffsets[pageIndex*2+1];
        seam.hidden=!(cfg.showSpreadDivider && spread && middle!==undefined && middle<end);
        // The decorative spine is positioned independently of text geometry in CSS.
        updateSceneProgress();updateTranscript();
        if(changed && animate && cfg.pageAnimation!=='none' && !matchMedia('(prefers-reduced-motion: reduce)').matches){
            pageMotion?.cancel();
            const direction=(transition?transition.delta:(pageIndex>previous?1:-1))*(vertical?-1:1);
            const duration=Math.max(150,Math.min(1000,Number(cfg.pageAnimationDuration)||450));
            if(wantsCurl && runRealCurl(oldCurl,c,direction,duration,transition?undefined:previous))return;
            if(cfg.pageAnimation==='curl'||cfg.pageAnimation==='realistic'){runLightPageTurn(c,direction,duration);return;}
            let frames;
            if(cfg.pageAnimation==='crossfade') frames=[{opacity:0,filter:'blur(3px)'},{opacity:1,filter:'blur(0px)'}];
            else frames=[{opacity:.15,transform:`translateX(${direction*48}px)`},{opacity:1,transform:'none'}];
            pageMotion=c.animate(frames,{duration,easing:'cubic-bezier(.16,1,.3,1)'});
        }
    }
    function pageForTarget(target){refreshPages(target);}
    let lastPageFollowTime=0, lastPageFollowTarget=null;
    function followPageCharacter(target, offset, length) {
        if(curlHeld())return;
        const now=performance.now();
        if(target===lastPageFollowTarget && now-lastPageFollowTime<45)return;
        lastPageFollowTime=now;lastPageFollowTarget=target;
        if (target.closest('.cnr-chapter') !== pageChapter) refreshPages(target);
        const c=st.content;
        if (!c || !pageChapter) return;
        return withStablePageGeometry(()=>measurePageCharacter(target,offset,length));
    }
    function measurePageCharacter(target,offset,length){
        const c=st.content;
        const walker=document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
        let node, remaining=offset;
        while ((node=walker.nextNode())) {
            if (remaining >= node.length) { remaining-=node.length; continue; }
            const range=document.createRange();
            range.setStart(node,remaining); range.setEnd(node,Math.min(node.length,remaining+length));
            const r=range.getClientRects()[0]; if(!r) return;
            const box=c.getBoundingClientRect(), vertical=cfg.orientation==='vertical';
            const pos=vertical?box.right-(r.left+r.right)/2-c.scrollLeft:(r.left+r.right)/2-box.left+c.scrollLeft;
            let index=0;
            for(let j=1;j<pageOffsets.length;j++) if(pageOffsets[j]<=pos) index=j;
            if(index!==pageIndex) showPage(index,true);
            return;
        }
    }

    async function turnPage(delta){
        if(pageBusy||!pageChapter||curlHeld())return;
        interruptSettle();
        const next=pageIndex+delta;if(next>=0&&next<pageOffsets.length){showPage(next);return;}
        pageBusy=true;
        try{let chapters=[...st.content.querySelectorAll('.cnr-chapter')], i=chapters.indexOf(pageChapter)+delta;
            if(i>=chapters.length&&st.next){await loadChapter(st.next);if(!st.active)return;chapters=[...st.content.querySelectorAll('.cnr-chapter')];}
            const target=chapters[i]?.querySelector('.cnr-sentence');if(target){refreshPages(target,delta);}
        }finally{pageBusy=false;}
    }
    let pageResizeTimer;
    window.addEventListener('resize',()=>{clearTimeout(pageResizeTimer);pageResizeTimer=setTimeout(()=>{if(st.active&&cfg.navigation==='paginated'){pageSignature='';refreshPages();}},120);});
    document.fonts?.addEventListener('loadingdone',()=>{if(st.active&&cfg.navigation==='paginated'){pageSignature='';refreshPages();}});

    function scrollToSentence(target, behavior='smooth') {
        if (!target || !st.content) return;
        if (cfg.navigation === "paginated") { pageForTarget(target); return; }
        if (cfg.orientation !== 'vertical') { target.scrollIntoView({block:'center',inline:'center',behavior}); return; }
        const r = (target.querySelector('.cnr-spoken-word') || target).getClientRects()[0];
        if (!r) return;
        const c=st.content.getBoundingClientRect();
        st.content.scrollTo({left:st.content.scrollLeft+(r.left+r.right-c.left-c.right)/2,top:0,behavior});
    }

    function highlightCurrent(preservePage = false) {
        clearHighlight();

        const item = st.queue[st.index];
        if (!item) return;

        st.currentElement = item.element;
        item.element.classList.add("cnr-speaking");

        if (!preservePage && (cfg.navigation !== "paginated" || cfg.autoPageTurn || !st.playing)) scrollToSentence(item.element);
    }


    // =====================================
    // Audio lifecycle
    // =====================================

    function clearTimers() {
        clearTimeout(st.gapTimer);
        clearInterval(st.watchdog);
        st.gapTimer = null;
        st.watchdog = null;
    }

    function releaseAudio() {
        stopAlignment();
        st.audio.pause();
        st.audio.removeAttribute("src");
        st.audioReady = false;

        if (st.objectURL) {
            URL.revokeObjectURL(st.objectURL);
            st.objectURL = null;
        }
    }

    // Browser speech is local to Chrome. It does not need the Python server.
    // Voice availability depends on the browser and operating system.
    function stopBrowserSpeech() {
        st.browserUtterance = null;
        st.browserSpeaking = false;
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }
    }

    function speakInBrowser(text, generation, reason = "") {
        if (!("speechSynthesis" in window) ||
            !("SpeechSynthesisUtterance" in window)) {
            throw new Error("Browser speech synthesis is unavailable");
        }

        stopBrowserSpeech();
        releaseAudio();
        clearTimers();

        const utterance = new SpeechSynthesisUtterance(cleanTTSText(text));
        const voices = window.speechSynthesis.getVoices();
        const chineseVoices = voices.filter(v => /^zh(?:-|_)/i.test(v.lang));
        const preferred = cfg.voice.startsWith("zh-TW") ? "zh-TW" : "zh-CN";
        utterance.voice = chineseVoices.find(v => v.lang === preferred) ||
            chineseVoices[0] || null;
        utterance.lang = utterance.voice?.lang || preferred;
        utterance.rate = Math.max(0.5, Math.min(3, Number(cfg.speed) || 1));
        utterance.volume = effectiveVolume();

        st.browserUtterance = utterance;
        st.browserSpeaking = true;
        st.completed = false;
        st.advancing = false;
        setStatus((reason ? "Edge unavailable — " : "") +
            "Browser TTS " + (st.index + 1) + " / " + st.queue.length);

        utterance.onend = () => {
            if (st.browserUtterance !== utterance ||
                generation !== st.generation) return;
            st.browserSpeaking = false;
            st.browserUtterance = null;
            finishSegment(generation);
        };
        utterance.onerror = event => {
            if (st.browserUtterance !== utterance ||
                generation !== st.generation) return;
            st.browserSpeaking = false;
            st.browserUtterance = null;
            if (event.error === "canceled" || event.error === "interrupted") return;
            st.playing = false;
            st.paused = false;
            setStatus("Browser TTS error: " + (event.error || "unknown"));
            updatePlayButton();
        };

        window.speechSynthesis.speak(utterance);
    }

    function invalidatePrefetch() {
        st.prefetchToken++;

        if (st.prefetchRequest) {
            st.prefetchRequest.abort();
            st.prefetchRequest = null;
        }

        st.prefetch = null;
    }

    function cancelPlayback() {
        st.generation++;
        clearTimers();

        if (st.request) {
            st.request.abort();
            st.request = null;
        }

        invalidatePrefetch();
        stopBrowserSpeech();
        st.fetching = false;
        st.completed = false;
        st.advancing = false;
        releaseAudio();
    }

    function cleanTTSText(text) {
        return String(text || "")
            // Standalone ellipses are excluded; preserve pauses inside sentences.
            .replace(/^\s*$/, "")

            // Remove repeated punctuation without introducing commas
            .replace(/[！!]{2,}/g, "！")
            .replace(/[？?]{2,}/g, "？")

            // Remove decorative symbols
            .replace(/[★☆◆◇■□●○※]/g, "")

            // Normalize whitespace
            .replace(/\s+/g, " ")
            .trim();
    }

    // The Python server receives one request
    // for each grouped text segment.
    function requestAudio(text) {
        const isMelo = cfg.ttsEngine === "melo";
        const data = JSON.stringify({ text: cleanTTSText(text), voice: cfg.voice, rate: 0 });
        const options = { method: "POST", headers: { "Content-Type": "application/json" }, data };
        let request = http(isMelo ? MELO_URL : TTS_URL + "-aligned", { ...options, binary: isMelo });
        let aborted = false;
        const promise = request.promise.then(response => {
            if (isMelo) return response;
            const result = JSON.parse(response.responseText);
            const bytes = Uint8Array.from(atob(result.audio), c => c.charCodeAt(0));
            const blob = new Blob([bytes], { type: result.mime || "audio/mpeg" });
            alignedBoundaries.set(blob, result.boundaries || []);
            return { response: blob };
        }).catch(error => {
            if (isMelo || aborted) throw error;
            request = http(TTS_URL, { ...options, binary: true });
            return request.promise;
        });
        return { promise, abort: () => { aborted = true; request.abort(); } };
    }

    // =====================================
    // Audio prefetch
    // =====================================

    function startPrefetch(index) {
        if (!st.active || !st.playing || cfg.ttsEngine === "browser") return;
        if (index >= st.queue.length) return;

        const item = st.queue[index];
        if (!item) return;

        if (
            st.prefetch &&
            st.prefetch.index === index &&
            st.prefetch.text === item.text &&
            st.prefetch.voice === cfg.voice
        ) return;

        invalidatePrefetch();

        const token = st.prefetchToken;
        const voice = cfg.voice;
        const request = requestAudio(item.text);

        st.prefetchRequest = request;

        const entry = {
            index,
            text: item.text,
            voice,
            blob: null,
            promise: null
        };

        st.prefetch = entry;

        entry.promise = request.promise
            .then(response => {
                if (
                    token !== st.prefetchToken ||
                    !st.active
                ) return null;

                const blob = response.response;

                if (
                    !(blob instanceof Blob) ||
                    blob.size === 0
                ) return null;

                entry.blob = blob;
                return blob;
            })
            .catch(() => null)
            .finally(() => {
                if (token === st.prefetchToken) {
                    st.prefetchRequest = null;
                }
            });
    }

    async function obtainFreshAudio(index, generation) {
        const item = st.queue[index];
        if (!item) return null;

        // First try the prefetched audio.
        const cached = st.prefetch;

        if (
            cached &&
            cached.index === index &&
            cached.text === item.text &&
            cached.voice === cfg.voice
        ) {
            const blob = cached.blob || await cached.promise;

            if (generation !== st.generation) return null;

            if (blob) {
                st.prefetch = null;
                return blob;
            }
        }

        if (generation !== st.generation) return null;

        const maxAttempts = 3;

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            if (generation !== st.generation || !st.active) {
                return null;
            }

            const request = requestAudio(item.text);
            st.request = request;

            try {
                const response = await request.promise;

                if (generation !== st.generation) return null;

                const blob = response.response;

                if (!(blob instanceof Blob) || blob.size === 0) {
                    throw new Error("Invalid TTS response");
                }

                return blob;

            } catch (error) {
                if (generation !== st.generation || !st.active) {
                    return null;
                }

                console.warn(
                    `[Novel Reader] TTS attempt ${attempt}/${maxAttempts} failed:`,
                    error
                );

                if (attempt === maxAttempts) {
                    throw error;
                }

                setStatus(
                    `TTS temporarily unavailable. Retrying ${attempt}/${maxAttempts - 1}...`
                );

                await new Promise(resolve =>
                    setTimeout(resolve, attempt * 1500)
                );

            } finally {
                if (st.request === request) {
                    st.request = null;
                }
            }
        }

        return null;
    }

    // =====================================
    // Chapter boundary handling
    // =====================================

    async function ensureChapter(generation) {
        if (st.index < st.queue.length) return true;
        if (!st.next) return false;

        while (
            st.loading &&
            st.active &&
            generation === st.generation
        ) {
            await new Promise(resolve => setTimeout(resolve, 150));
        }

        if (
            !st.active ||
            generation !== st.generation
        ) return false;

        if (st.index < st.queue.length) return true;

        if (st.next && !st.chapters.has(st.next)) {
            await loadChapter(st.next);
        }

        return (
            st.active &&
            generation === st.generation &&
            st.index < st.queue.length
        );
    }

    // =====================================
    // Continuous playback
    // =====================================

    function finishSegment(generation) {
        if (
            !st.active ||
            !st.playing ||
            st.paused ||
            generation !== st.generation ||
            st.completed ||
            st.advancing
        ) return;

        st.completed = true;
        st.advancing = true;

        clearTimers();

        const delay = Math.max(
            0,
            Math.min(1500, Number(cfg.gap) || 0)
        );

        st.gapTimer = setTimeout(() => {
            if (
                !st.active ||
                !st.playing ||
                st.paused ||
                generation !== st.generation
            ) return;

            advanceSegment();
        }, delay);
    }

    function startWatchdog(generation) {
        clearInterval(st.watchdog);
        let lastTime = st.audio.currentTime;
        let lastProgress = Date.now();

        st.watchdog = setInterval(() => {
            if (!st.active || !st.playing || st.paused ||
                generation !== st.generation || !st.audioReady) return;

            const a = st.audio;
            if (a.ended || (Number.isFinite(a.duration) &&
                a.duration > 0 && a.currentTime >= a.duration - 0.05)) {
                finishSegment(generation);
                return;
            }

            if (a.currentTime > lastTime + 0.05) {
                lastTime = a.currentTime;
                lastProgress = Date.now();
            } else if (Date.now() - lastProgress > 8000) {
                clearInterval(st.watchdog);
                st.watchdog = null;
                st.lastAudio = null;
                if (cfg.ttsEngine === "auto") {
                    try {
                        speakInBrowser(st.queue[st.index]?.text || "", generation,
                            "Edge playback stalled");
                    } catch (error) {
                        st.playing = false;
                        setStatus(error.message);
                        updatePlayButton();
                    }
                } else {
                    st.playing = false;
                    st.audio.pause();
                    setStatus("Edge audio stalled — press Play to retry");
                    updatePlayButton();
                }
            }
        }, 250);
    }

    async function playCurrent(preservePage = false) {
        if(bsOn)return;
        if (
            !st.active ||
            !st.playing ||
            st.paused ||
            st.fetching
        ) return;

        const generation = st.generation;

        if (st.index >= st.queue.length) {
            const available = await ensureChapter(generation);

            if (
                generation !== st.generation ||
                !st.active ||
                !st.playing ||
                st.paused
            ) return;

            if (!available) {
                st.playing = false;
                st.paused = false;
                setStatus("End of available chapters");
                updatePlayButton();
                return;
            }
        }

        const item = st.queue[st.index];
        if (!item) return;

        highlightCurrent(preservePage);

        setStatus(
            "Reading " + (st.index + 1) +
            " / " + st.queue.length, "progress"
        );

        st.fetching = true;

        try {
            if (cfg.ttsEngine === "browser") {
                speakInBrowser(item.text, generation);
                return;
            }

            const blob = await obtainAudio(
                st.index,
                generation
            );

            if (
                generation !== st.generation ||
                !st.active
            ) return;

            if (!blob) {
                throw new Error("Audio unavailable");
            }

            releaseAudio();

            st.objectURL = URL.createObjectURL(blob);
            st.audio.src = st.objectURL;
            st.audio.playbackRate = Number(cfg.speed);
            st.audio.dataset.generation = String(generation);
            st.audioReady = true;
            beginAlignment(blob, item.text);
            st.completed = false;
            st.advancing = false;

            // Generate the next audio while the
            // current segment is playing.
            startPrefetch(st.index + 1);

            if (st.paused || !st.playing) return;

            await st.audio.play();

            if (generation === st.generation) {
                startWatchdog(generation);
            }

        } catch (error) {
            if (generation !== st.generation) return;

            if (cfg.ttsEngine === "auto" && st.playing && !st.paused) {
                console.warn("[Novel Reader] Edge failed, using browser:", error);
                try {
                    speakInBrowser(item.text, generation, error.message);
                    return;
                } catch (fallbackError) {
                    error = fallbackError;
                }
            }

            st.playing = false;
            st.paused = false;

            clearTimers();
            setStatus("TTS error: " + error.message);
            updatePlayButton();

            console.error("[Novel Reader TTS]", error);

        } finally {
            if (generation === st.generation) {
                st.fetching = false;
            }
        }
    }

    function play() {
        if(bsOn){bsSeekSerial++;bsSeekPending=null;bsLast="";bsIndex=-1;bsFailures=0;bsCommand("toggle");bsReceive(GM_getValue(BS,null));return;}
        if (!st.active) return;

        if (st.playing && !st.paused) {
            pause();
            return;
        }

        if (!st.queue.length) {
            setStatus("No text loaded");
            return;
        }

        // Starting afresh after scrolling elsewhere begins at the text on screen.
        if (!st.playing && !st.paused && !sentenceOnScreen(st.queue[st.index]?.element)) {
            const visible = visibleIndex();
            if (visible !== st.index) {
                cancelPlayback();
                st.index = visible;
            }
        }

        st.playing = true;
        st.paused = false;

        updatePlayButton();

        if (st.gapTimer !== null) {
            clearTimeout(st.gapTimer);
            st.gapTimer = null;

            if (st.advancing) {
                const generation = st.generation;
                st.gapTimer = setTimeout(() => {
                    if (
                        generation !== st.generation ||
                        !st.playing ||
                        st.paused
                    ) return;

                    advanceSegment();
                }, 0);
                return;
            }
        }

        if (st.browserSpeaking && st.browserUtterance) {
            window.speechSynthesis.resume();
            return;
        }

        if (st.audioReady && !st.audio.ended) {
            const generation = st.generation;

            st.audio.playbackRate = Number(cfg.speed);

            st.audio.play().then(() => {
                if (generation === st.generation) {
                    startWatchdog(generation);
                }
            }).catch(error => setStatus(error.message));

            return;
        }

        if (!st.fetching) playCurrent();
    }

    function pause() {
        if(bsOn){bsCommand("pause");return;}
        if (!st.playing) return;

        st.paused = true;
        st.audio.pause();
        if (st.browserSpeaking) window.speechSynthesis.pause();

        clearTimers();

        setStatus(cfg.navigation === "paginated" ? "Paused at " + (st.index + 1) : "Paused");
        updatePlayButton();
    }

    function jumpTo(index) {
        if(bsOn){bsSeekSentence(index);return;}
        if (!st.active || !st.queue.length) return;

        index = Math.max(
            0,
            Math.min(index, st.queue.length - 1)
        );

        cancelPlayback();

        st.index = ui.viewIndex = index;
        st.repeatDone = 0;
        if (st.sleep?.chapter) st.sleep.chapter = st.queue[index].element.closest(".cnr-chapter");
        st.playing = true;
        st.paused = false;

        highlightCurrent();
        updatePlayButton();

        playCurrent();
    }

    function previousSentence() {
        if(bsOn){bsSeekSentence(st.index-1);return;}
        jumpTo(st.index - 1);
    }

    function nextSentence() {
        if(bsOn){bsSeekSentence(st.index+1);return;}
        jumpTo(st.index + 1);
    }

    // Only one ended handler.
    st.audio.addEventListener("ended", () => {
        const generation = Number(
            st.audio.dataset.generation
        );

        finishSegment(generation);
    });

    st.audio.addEventListener("error", () => {
        if (!st.active || !st.playing) return;
        const generation = Number(
            st.audio.dataset.generation
        );

        if (generation !== st.generation) return;
        st.lastAudio = null;

        if (cfg.ttsEngine === "auto") {
            try {
                speakInBrowser(st.queue[st.index]?.text || "", generation,
                    "Edge audio error");
            } catch (error) {
                st.playing = false;
                setStatus(error.message);
                updatePlayButton();
            }
        } else {
            st.playing = false;
            setStatus("Edge audio error — press Play to retry");
            updatePlayButton();
        }
    });

    // =====================================
    // Preferences
    // =====================================

    function changeGrouping() {
        const wasPlaying = st.playing && !st.paused;
        const previousIndex = st.index;

        cancelPlayback();

        st.playing = false;
        st.paused = false;

        rebuildQueue(true);

        if (!st.queue.length) {
            st.index = 0;
        } else {
            st.index = Math.min(
                st.index,
                st.queue.length - 1
            );
        }

        highlightCurrent();
        updatePlayButton();

        if (wasPlaying) {
            st.playing = true;
            playCurrent();
            updatePlayButton();
        }
    }

    function changeVoice() {
        const wasPlaying = st.playing && !st.paused;

        cancelPlayback();
        st.playing = false;
        st.paused = false;

        if (wasPlaying) {
            st.playing = true;
            playCurrent();
        }

        updatePlayButton();
    }


    // Local AI backgrounds: one active selection and one optional next chapter.
    const AI_URL = 'http://127.0.0.1:8768';
    let aiSession = '', aiSeq = 0, aiTimer = null, aiVisible = null;
    let aiSince = 0, aiSignature = '', aiBusy = false, aiShown = '';
    let aiLayers = [], aiObjects = [], aiFront = 0, aiEpoch = 0;
    let aiStatus = null, aiEnabledControl = null;
    function aiPost(path, data) {
        return http(AI_URL + path, {method:'POST', headers:{'Content-Type':'application/json'}, data:JSON.stringify(data)}).promise.then(r => JSON.parse(r.responseText));
    }
    function aiMessage(message) { if (aiStatus) aiStatus.textContent = message; }
    function aiStop() {
        clearInterval(aiTimer); aiTimer = null;
        aiEpoch++; aiBusy = false;
        if (aiSession) aiPost('/cancel', {session:aiSession, seq:++aiSeq}).catch(()=>{});
        aiSession = ''; aiSignature = ''; aiVisible = null; aiShown = '';
        aiLayers.forEach(layer => layer.remove());
        aiObjects.forEach(url => {if(url) URL.revokeObjectURL(url);});
        aiLayers=[]; aiObjects=[]; aiFront=0;
        aiMessage('Disabled');
    }
    function aiStart() {
        if (!st.active || !cfg.aiBackground || aiTimer) return;
        aiSession = Date.now().toString(36) + Math.random().toString(36).slice(2);
        aiSeq=0; aiSince=0;
        aiLayers = [0,1].map(() => {
            const layer = el('div');
            layer.style.cssText='position:fixed;inset:0;z-index:0;pointer-events:none;background-size:cover;background-position:center;opacity:0;transition:opacity .8s ease, transform .35s ease-out;';
            st.root.prepend(layer); return layer;
        });
        aiMessage('Waiting for chapter…');
        aiTimer=setInterval(aiTick, 600);
        aiTick();
    }
    function aiDisable() {
        cfg.aiBackground=false;
        if(aiEnabledControl) aiEnabledControl.checked=false;
        aiStop(); save(); syncSettingsControls();
    }
    function aiText(section) {
        return [...section.querySelectorAll('.cnr-paragraph')].map(p=>p.dataset.original || '').join('\n');
    }
    // Remove only nearly uniform white bands connected to image edges.
    async function trimAIWhiteMargins(image, originalURL) {
        try {
            const w=image.naturalWidth,h=image.naturalHeight;
            const canvas=document.createElement('canvas'); canvas.width=w;canvas.height=h;
            const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
            const pixels=ctx.getImageData(0,0,w,h).data;
            const white=(x,y)=>{const i=(y*w+x)*4;return pixels[i]>=242&&pixels[i+1]>=242&&pixels[i+2]>=242&&pixels[i+3]>=250;};
            const band=(vertical,n)=>{const len=vertical?h:w;let count=0;for(let i=0;i<len;i++)if(vertical?white(n,i):white(i,n))count++;return count/len>=.99;};
            const scan=(vertical,reverse)=>{const len=vertical?w:h;let n=0;const limit=Math.floor(len*.15);while(n<limit&&band(vertical,reverse?len-1-n:n))n++;return n===limit||n<2?0:n;};
            const l=scan(true,false),r=scan(true,true),t=scan(false,false),b=scan(false,true);
            if(!(l||r||t||b))return originalURL;
            const out=document.createElement('canvas');out.width=w-l-r;out.height=h-t-b;
            out.getContext('2d').drawImage(canvas,l,t,out.width,out.height,0,0,out.width,out.height);
            const blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'));
            if(!blob)return originalURL;
            const cropped=URL.createObjectURL(blob);URL.revokeObjectURL(originalURL);return cropped;
        }catch{return originalURL;}
    }
    async function aiTick() {
        if (!st.active || !cfg.aiBackground) return;
        const visible=getVisibleChapterUrl();
        if (visible!==aiVisible) {
            aiVisible=visible; aiSince=Date.now(); aiSignature='';
            // Invalidate pending UI work and remove obsolete queued jobs immediately.
            aiEpoch++; aiBusy=false;
            aiPost('/cancel',{session:aiSession,seq:++aiSeq}).catch(()=>{});
        }
        if (!visible || aiBusy || Date.now()-aiSince < 2000) return;
        const sections=[...st.content.querySelectorAll('.cnr-chapter')];
        const index=sections.findIndex(s=>s.dataset.url===visible);
        if(index<0) return;
        const selected=[sections[index]];
        if(cfg.aiPrefetch && sections[index+1]) selected.push(sections[index+1]);
        const signature=JSON.stringify([selected.map(s=>s.dataset.url),cfg.imageSettings]);
        if(signature!==aiSignature) {aiSignature=signature; aiSeq++;}
        const epoch=aiEpoch, seq=aiSeq, session=aiSession;
        aiBusy=true;
        const valid=()=>st.active && cfg.aiBackground && epoch===aiEpoch && seq===aiSeq && session===aiSession && getVisibleChapterUrl()===visible;
        try {
            const result=await aiPost('/select',{session,seq,chapters:selected.map(aiText),settings:cfg.imageSettings});
            if(!valid() || !result.jobs?.length) return;
            const job=result.jobs[0];
            aiMessage(job.status==='error' ? 'Image error: '+job.error : 'Background: '+job.status);
            if(job.status!=='ready') return;
            if(aiShown===job.key) {aiLayers[aiFront].dataset.chapter=visible;updateSceneProgress();return;}
            const r=await http(AI_URL+'/image/'+job.key+'.png',{binary:true}).promise;
            if(!valid()) return;
            let url=URL.createObjectURL(r.response);
            const image=new Image(); image.src=url;
            try { await image.decode(); } catch(e) {URL.revokeObjectURL(url); throw e;}
            if(!valid()) {URL.revokeObjectURL(url);return;}
            url=await trimAIWhiteMargins(image,url);
            if(!valid()) {URL.revokeObjectURL(url);return;}
            const back=1-aiFront;
            if(aiObjects[back]) URL.revokeObjectURL(aiObjects[back]);
            aiObjects[back]=url;
            aiLayers[back].style.transform=aiLayers[back].dataset.chapter===visible?aiLayers[back].style.transform:'scale(1)';
            aiLayers[back].style.backgroundImage=`url("${url}")`;
            aiLayers[back].style.zIndex='0';
            aiLayers[back].style.opacity='1';
            aiLayers[aiFront].style.opacity='0';
            aiFront=back; aiShown=job.key;
            aiLayers[back].dataset.chapter = visible;
            updateSceneProgress();
        } catch(e) {if(valid()) aiMessage('Image API unavailable: '+e.message);}
        finally {if(epoch===aiEpoch && session===aiSession) aiBusy=false;}
    }
    function updateSceneProgress() {
        if(!st.content) return;
        const url=getVisibleChapterUrl();
        const section=[...st.content.querySelectorAll('.cnr-chapter')].find(s=>s.dataset.url===url);
        if(!section) return;
        const r=section.getBoundingClientRect();
        const progress=cfg.navigation === "paginated" ? (pageIndex+1)/Math.max(1,pageOffsets.length) : Math.max(0,Math.min(1,cfg.orientation==='vertical'?(r.right-innerWidth*.65)/Math.max(1,r.width):(innerHeight*.35-r.top)/Math.max(1,r.height)));
        const zoomProgress=cfg.zoomCurve==='in'?progress**2:cfg.zoomCurve==='out'?1-(1-progress)**2:cfg.zoomCurve==='smooth'?progress*progress*(3-2*progress):progress;
        const title=st.root?.querySelector('#cnr-floating-title');
        if(title) title.textContent=section.querySelector('h2')?.textContent || '';
        const meter=st.root?.querySelector('#cnr-chapter-meter i');
        if(meter) meter.style.width=(progress*100)+'%';
        for(const layer of aiLayers) {
            if(cfg.navigation==='paginated' || !cfg.cinematicZoom || matchMedia("(prefers-reduced-motion: reduce)").matches) layer.style.transform='scale(1)';
            else if(layer.dataset.chapter===url) layer.style.transform=`scale(${1+zoomProgress*Number(cfg.zoomIntensity)/100})`;
        }
    }
    const dictionary = (() => {
  'use strict';
  const CEDICT_URL = 'https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz';
  const root = () => document.getElementById('cnr-root');
  const sentence = el => (el instanceof Element ? el : el?.parentElement)?.closest('#cnr-root .cnr-sentence');
  let popup, button, selection = '', dict, loading, serial = 0, suppressUntil = 0;
  const seg = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh', {granularity:'word'}) : null;
  function database() {
    return new Promise((resolve,reject) => {
      const req = indexedDB.open('cnr-dictionary',1);
      req.onupgradeneeded = () => req.result.createObjectStore('data');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function cache(value, key = 'cedict') {
    const db = await database();
    try {
      return await new Promise((resolve,reject) => {
        const tx = db.transaction('data', value === undefined ? 'readonly' : 'readwrite');
        const store = tx.objectStore('data');
        const req = value === undefined ? store.get(key) : store.put(value,key);
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } finally { db.close(); }
  }
  function download() {
    return new Promise((resolve,reject) => GM_xmlhttpRequest({
      method:'GET', url:CEDICT_URL, responseType:'arraybuffer', timeout:90000,
      onload: async r => {
        try {
          if (r.status !== 200) throw Error('HTTP '+r.status);
          const bytes = new Uint8Array(r.response);
          const blob = new Blob([bytes]);
          const raw = bytes[0] === 31 && bytes[1] === 139
            ? await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).text()
            : await blob.text();
          resolve(raw);
        } catch(e) { reject(e); }
      }, onerror:()=>reject(Error('Download failed')), ontimeout:()=>reject(Error('Download timed out'))
    }));
  }
  async function getDict() {
    if (dict) return dict;
    if (loading) return loading;
    loading = (async () => {
      let raw = await cache().catch(()=>null);
      if (!raw) raw = await download();
      const map = new Map();
      for (const line of raw.split(/\r?\n/)) {
        const m = line.match(/^(\S+) (\S+) \[([^\]]+)\] \/(.+)\/$/);
        if (!m) continue;
        const entry = {trad:m[1],simp:m[2],pinyin:m[3],defs:m[4].split('/')};
        for (const key of new Set([entry.trad,entry.simp])) {
          if (!map.has(key)) map.set(key,[]);
          map.get(key).push(entry);
        }
      }
      if (map.size < 1000) throw Error('Invalid dictionary data');
      await cache(raw).catch(()=>{});
      return dict = map;
    })();
    try { return await loading; } finally { loading = null; }
  }
  async function chineseDefinitions(word) {
    const key = 'moedict:' + word;
    const saved = await cache(undefined, key).catch(()=>null);
    if (Array.isArray(saved)) return saved;
    const data = await new Promise((resolve,reject) => GM_xmlhttpRequest({
      method:'GET', url:'https://www.moedict.tw/uni/'+encodeURIComponent(word),
      timeout:12000,
      onload:r=>{
        if(r.status===404) return resolve(null);
        if(r.status!==200) return reject(Error('HTTP '+r.status));
        try { resolve(JSON.parse(r.responseText)); } catch(e) { reject(e); }
      }, onerror:()=>reject(Error('Network error')), ontimeout:()=>reject(Error('Timeout'))
    }));
    const defs = (data?.heteronyms || []).flatMap(h => (h.definitions || []).map(d => {
      const clean = t => String(t || '').replace(/[`~]/g,'');
      return [clean(d.type),clean(d.def)].filter(Boolean).join(' · ');
    })).filter(Boolean);
    const result = [...new Set(defs)];
    if(result.length) await cache(result,key).catch(()=>{});
    return result;
  }
  function node(tag,text,css) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (css) el.style.cssText = css;
    return el;
  }
  // Popups share the reader's own surfaces.
  function popupGlass(el) { el.classList.add('cx-ui', 'cx-glass'); }
  function popupButton(label) {
    const b=node('button',label);
    b.type='button';
    b.className='cx-btn';
    return b;
  }
  function close() { serial++; popup?.remove(); popup=null; }
  function hideButton() { button?.remove(); button=null; }
  function openPopup(x,y) {
    close(); hideButton();
    popup = node('div','','position:fixed;z-index:2147483647;border-radius:16px;padding:18px;width:min(360px,calc(100vw - 24px));max-height:55vh;overflow:auto;box-sizing:border-box;font:15px/1.6 system-ui,sans-serif;text-align:left;user-select:text;');
    root()?.append(popup);
    popup.id = 'cnr-dictionary-popup';
    popup.className = 'cx-ui cx-popup';
    for(const type of ['wheel','touchstart','touchmove','touchend'])popup.addEventListener(type,e=>e.stopPropagation());
    const observed=popup;const ro=new ResizeObserver(()=>{if(!observed.isConnected){ro.disconnect();return;}reposition(observed,y);});ro.observe(observed);
    popup.style.setProperty('writing-mode','horizontal-tb','important');
    popup.style.setProperty('direction','ltr','important');
    popup.style.setProperty('max-width','calc(100vw - 24px)','important');
    popup.style.fontSize = cfg.dictionarySize + 'px';
    popup.style.width = `min(${cfg.dictionaryWidth}px, calc(100vw - 24px))`;
    popup.style.left = Math.max(8,Math.min(x,innerWidth-popup.offsetWidth-8))+'px';
    popup.style.top = Math.max(8,Math.min(y+12,innerHeight-popup.offsetHeight-12))+'px';
    return popup;
  }
  function reposition(p,y) { p.style.left=Math.max(8,Math.min(parseFloat(p.style.left)||8,innerWidth-p.offsetWidth-8))+'px'; p.style.top=Math.max(8,Math.min(y+12,innerHeight-p.offsetHeight-12))+'px'; }
  function fallback(p,word) {
    if (!cfg.dictionaryGoogle) return;
    const a=node('a','Search Google ↗','color:var(--cx-accent);display:block;margin-top:12px');
    a.href='https://www.google.com/search?q='+encodeURIComponent(word+' 中文 意思 拼音 英文');
    a.target='_blank'; a.rel='noopener noreferrer'; p.append(a);
  }
  function candidates(text,index,map) {
    const out=[];
    for(let start=Math.max(0,index-11);start<=index;start++) {
      for(let end=index+1;end<=Math.min(text.length,start+12);end++) {
        const word=text.slice(start,end);
        if(map.has(word)) out.push(word);
      }
    }
    return [...new Set(out)].sort((a,b)=>b.length-a.length);
  }
  const visualCache=new Map();
  function visualCandidate(defs) {
    const physical=/\b(roof|eaves|bracket|building|architecture|temple|garment|coat|hat|clothing|animal|bird|fish|insect|plant|tree|herb|flower|weapon|sword|tool|instrument|mountain|cave|vessel|statue|creature|raincoat|gesture)\b|衣服|建築|屋簷|屋檐|植物|動物|鳥類|昆蟲|器具|兵器|山峰|洞穴|神獸|木構|雨衣|手勢/i;
    const abstract=/\b(figurative|metaphor|idiom|emotion|hypocrisy|deception|intention|abstract)\b|比喻|形容|心機|情緒|成語|抽象/i;
    return defs.some(d=>physical.test(d)) && !defs.some(d=>abstract.test(d));
  }
  function imageReferences(p,value,entries,y) {
    const area=node('div','','margin-top:14px');
    const trigger=popupButton('Show pictures');
    const results=node('div'); area.append(trigger,results);p.append(area);
    let started=false;
    const link=node('a','Search Google Images ↗','display:block;color:var(--cx-accent);margin-top:8px;font-size:.85em');
    link.href='https://www.google.com/search?tbm=isch&q='+encodeURIComponent(value);link.target='_blank';link.rel='noopener noreferrer';
    async function load(){
      if(started)return;started=true;trigger.hidden=true;results.textContent='Finding visual references…';
      try {
        let pages=visualCache.get(value);
        if(!pages){
          pages=[];
          const terms=[...new Set([value,...entries.map(e=>e.simp)])];
          for(const term of terms.slice(0,3)){
            const params=new URLSearchParams({action:'query',titles:term,redirects:'1',prop:'pageimages|pageprops',piprop:'thumbnail',pithumbsize:'480',format:'json'});
            const r=await http('https://zh.wikipedia.org/w/api.php?'+params).promise;
            pages.push(...Object.values(JSON.parse(r.responseText).query?.pages||{}).filter(x=>x.thumbnail?.source && !('disambiguation' in (x.pageprops||{}))));
            if(pages.length)break;
          }
          visualCache.set(value,pages);
        }
        if(!area.isConnected)return;results.replaceChildren();
        for(const page of pages.slice(0,1)){
          const a=node('a');a.href='https://zh.wikipedia.org/wiki/'+encodeURIComponent(page.title);a.target='_blank';a.rel='noopener noreferrer';
          const img=node('img','','display:block;width:100%;max-height:220px;object-fit:contain;border-radius:9px;background:#0002');img.alt=page.title;img.referrerPolicy='no-referrer';img.src=page.thumbnail.source;img.onerror=()=>{a.remove();};a.append(img);
          results.append(node('div','Visual reference · Wikipedia','font-size:.8em;opacity:.7;margin-bottom:6px'),a);
        }
        if(!pages.length)results.textContent='No matching reference article.';
      }catch(e){results.textContent='Image lookup unavailable.';started=false;trigger.hidden=false;}
      if(area.isConnected){results.append(link);reposition(p,y);}
    }
    trigger.onclick=load;
    return {auto(defs){if(visualCandidate(defs))load();}};
  }
  const translationCache = new Map();
  function translationChunks(text) {
    const chunks=[];
    let rest=text;
    while(rest.length>1000){
      let end=1000;
      const cut=rest.slice(0,end).search(/[。！？；\n][^。！？；\n]*$/);
      if(cut>=400)end=cut+1;
      if(/[\uD800-\uDBFF]/.test(rest[end-1]))end--;
      chunks.push(rest.slice(0,end));rest=rest.slice(end);
    }
    if(rest)chunks.push(rest);return chunks;
  }
  async function translateChunk(text){
    if(translationCache.has(text))return translationCache.get(text);
    const params=new URLSearchParams({client:'gtx',sl:'auto',tl:'en',dt:'t',q:text});
    const r=await http('https://translate.googleapis.com/translate_a/single?'+params).promise;
    const data=JSON.parse(r.responseText);
    const result=(data[0]||[]).map(row=>row?.[0]||'').join('');
    if(!result.trim())throw Error('No translation returned');
    if(translationCache.size>=100)translationCache.delete(translationCache.keys().next().value);
    translationCache.set(text,result);return result;
  }
  async function translateSelection(text,x,y){
    const p=openPopup(x,y),token=serial;
    p.style.width='min(560px, calc(100vw - 24px))';
    p.style.maxHeight='75vh';
    const closeBtn=popupButton('×');closeBtn.classList.add('cx-popup-close');closeBtn.setAttribute('aria-label','Close');closeBtn.onclick=close;
    p.append(closeBtn,node('div','Translation','font-size:20px;font-weight:600'),node('div','Chinese → English','font-size:.8em;opacity:.65;margin-bottom:10px'));
    p.append(node('div',text,'white-space:pre-wrap;overflow-wrap:anywhere;max-height:22vh;overflow:auto;padding:10px;background:var(--cx-hover);border-radius:8px;'));
    p.append(node('div','English translation','font-weight:600;color:var(--cx-accent);margin:14px 0 6px'));
    const result=node('div','','white-space:pre-wrap;overflow-wrap:anywhere');p.append(result);
    const status=node('div','Translating…','font-size:.85em;opacity:.7;margin:8px 0');p.append(status);
    const actions=node('div','','display:flex;gap:8px;flex-wrap:wrap;margin-top:12px');p.append(actions);
    const copy=popupButton('Copy translation');copy.disabled=true;copy.onclick=()=>navigator.clipboard.writeText(result.textContent).catch(()=>{});actions.append(copy);
    const listen=popupButton('Speak');listen.onclick=()=>speakSnippet(text);actions.append(listen);
    const link=node('a','Google Translate ↗','color:var(--cx-accent);align-self:center');link.href='https://translate.google.com/?sl=auto&tl=en&op=translate&text='+encodeURIComponent(text.slice(0,5000));link.target='_blank';link.rel='noopener noreferrer';actions.append(link);
    reposition(p,y);
    try{
      const chunks=translationChunks(text);const translated=[];
      for(let i=0;i<chunks.length;i++){
        if(token!==serial||!p.isConnected)return;
        status.textContent=`Translating ${i+1} / ${chunks.length}…`;
        translated.push(await translateChunk(chunks[i]));
        if(token!==serial||!p.isConnected)return;
        result.textContent=translated.join('\n\n');copy.disabled=false;reposition(p,y);
      }
      status.textContent='Google Translate';
    }catch(e){if(token===serial&&p.isConnected)status.textContent='Translation unavailable or incomplete: '+e.message+'. Try Google Translate.';}
    reposition(p,y);
  }
  async function smartLookup(word,x,y){
    if(word.length>24 || /[。！？；\n]/.test(word))return translateSelection(word,x,y);
    const p=openPopup(x,y),token=serial;p.textContent='Checking dictionary…';
    let exact=false;
    try{exact=(await getDict()).has(word);}catch(e){}
    if(token!==serial||!p.isConnected)return;
    if(!exact){try{exact=(await chineseDefinitions(word)).length>0;}catch(e){}}
    if(token!==serial||!p.isConnected)return;
    return exact?lookup(word,x,y):translateSelection(word,x,y);
  }
  async function lookup(word,x,y,context=null) {
    const p=openPopup(x,y), token=serial;
    p.textContent='Loading CC-CEDICT… (first use downloads dictionary)';
    try {
      const map=await getDict();
      if(token!==serial || !p.isConnected) return;
      const matches=context ? candidates(context.text,context.index,map) : [];
      if(matches.length) word=matches[0];
      let renderId = 0;
      async function render(value) {
        const id = ++renderId;
        p.replaceChildren();
        const closeBtn=popupButton('×');closeBtn.classList.add('cx-popup-close');closeBtn.setAttribute('aria-label','Close');
        closeBtn.onclick=close; p.append(closeBtn,node('div',value,'font-size:24px;font-weight:600;overflow-wrap:anywhere'));
        const say=popupButton('Speak');say.style.margin='6px 0';say.onclick=()=>speakSnippet(value);p.append(say);
        const entries=map.get(value)||[];
        const heading = label => node('div',label,'color:var(--cx-accent);font-weight:600;margin-top:12px;border-top:1px solid var(--cx-line);padding-top:8px');
        if(cfg.dictionaryPinyin && entries.length) p.append(node('div',[...new Set(entries.map(e=>e.pinyin))].join(' / '),'color:var(--cx-accent)'));
        if(cfg.dictionaryChinese) p.append(heading('中文釋義 · 萌典'));
        const zh = node('div','載入中文釋義…'); if(cfg.dictionaryChinese) p.append(zh);
        if(cfg.dictionaryEnglish) p.append(heading('English definition · CC-CEDICT'));
        if(cfg.dictionaryEnglish && !entries.length) p.append(node('div','No exact English dictionary entry.'));
        for(const entry of (cfg.dictionaryEnglish ? entries.slice(0,12) : [])) {
          p.append(node('div',entry.trad===entry.simp?entry.trad:entry.trad+' / '+entry.simp,'margin-top:8px'),...(cfg.dictionaryPinyin ? [node('div',entry.pinyin,'color:var(--cx-accent)')] : []),node('div',entry.defs.join('; ')));
        }
        for(const alt of (cfg.dictionaryAlternatives ? matches : []).filter(v=>v!==value).slice(0,8)) {
          const b=popupButton(alt);b.style.margin='8px 5px 0 0';
          b.onclick=()=>render(alt); p.append(b);
        }
        fallback(p,value); p.append(node('div','中文：萌典（教育部辭典資料） · English: CC-CEDICT · CC BY-SA 4.0','font-size:11px;opacity:.65;margin-top:12px')); reposition(p,y);
        const refs=imageReferences(p,value,entries,y);
        const english=entries.flatMap(e=>e.defs);
        if (!cfg.dictionaryChinese) {refs.auto(english);return;}
        try {
          const traditional = [...new Set(entries.map(e=>e.trad))];
          let defs = [];
          for(const term of (traditional.length ? traditional : [value]).slice(0,3)) {
            defs.push(...await chineseDefinitions(term));
          }
          if(token!==serial || id!==renderId || !p.isConnected) return;
          zh.replaceChildren();
          defs = [...new Set(defs)];
          refs.auto([...english,...defs]);
          if(!defs.length) zh.textContent='未找到中文釋義。';
          else defs.forEach((d,i)=>zh.append(node('div',`${i+1}. ${d}`,'margin-top:5px')));
        } catch(e) {
          if(token!==serial || id!==renderId || !p.isConnected) return;
          zh.textContent='中文釋義暫時無法載入：'+e.message;refs.auto(english);
        }
        reposition(p,y);
      }
      render(word);
    } catch(e) {
      if(token!==serial) return;
      p.textContent='Dictionary unavailable: '+e.message; fallback(p,word); reposition(p,y);
    }
  }
  function point(e,el) {
    const pos=document.caretPositionFromPoint?.(e.clientX,e.clientY);
    const range=document.caretRangeFromPoint?.(e.clientX,e.clientY);
    const n=pos?.offsetNode || range?.startContainer;
    const offset=pos?.offset ?? range?.startOffset;
    if(!n || !el.contains(n)) return null;
    const r=document.createRange(); r.selectNodeContents(el); r.setEnd(n,offset);
    const text=el.textContent, index=Math.max(0,Math.min(text.length-1,r.toString().length));
    const part=seg?.segment(text).containing(index);
    return {text,index,word:part?.segment || text[index] || ''};
  }
  function selected() {
    const s=getSelection();
    const content=root()?.querySelector('#cnr-content');
    if(!s || !s.rangeCount || s.isCollapsed || !content?.contains(s.anchorNode) || !content.contains(s.focusNode)) return null;
    const word=s.toString().trim();
    if(!word) return null;
    const range=s.getRangeAt(0);
    const end=document.createRange();end.setStart(s.focusNode,s.focusOffset);end.collapse(true);
    const rect=end.getBoundingClientRect();
    const parts=Array.from(range.getClientRects()).filter(r=>r.width&&r.height);
    const fallback=parts[parts.length-1]||range.getBoundingClientRect();
    return {word,range:range.cloneRange(),rect:(rect.width||rect.height)?rect:fallback,anchor:sentence(s.anchorNode)||sentence(s.focusNode)};
  }
  function draggablePanel(panel, handle, key) {
    const storage='cnr-panel-position-'+key;
    let drag=null;
    function place(x,y) {
      panel.style.right='auto';panel.style.bottom='auto';
      panel.style.left=Math.max(8,Math.min(x,innerWidth-panel.offsetWidth-8))+'px';
      panel.style.top=Math.max(8,Math.min(y,innerHeight-panel.offsetHeight-8))+'px';
    }
    function clamp(){if(panel.isConnected && panel.offsetWidth){const r=panel.getBoundingClientRect();place(r.left,r.top);}}
    try {const p=JSON.parse(localStorage.getItem(storage));if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y))place(p.x,p.y);}catch{}
    handle.style.cursor='grab';handle.style.touchAction='none';handle.style.userSelect='none';
    handle.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button,input,textarea,a'))return;const r=panel.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};handle.setPointerCapture(e.pointerId);e.preventDefault();});
    handle.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)place(e.clientX-drag.x,e.clientY-drag.y);});
    function end(e){if(drag?.id!==e.pointerId)return;drag=null;const r=panel.getBoundingClientRect();try{localStorage.setItem(storage,JSON.stringify({x:r.left,y:r.top}));}catch{}}
    handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);
    const observer=new ResizeObserver(clamp);observer.observe(panel);
    const cleanup=new MutationObserver(()=>{if(!panel.isConnected){observer.disconnect();cleanup.disconnect();window.removeEventListener('resize',clamp);}});cleanup.observe(root(),{childList:true,subtree:true});window.addEventListener('resize',clamp);
  }
  let viewer=null, viewURL=null, passageNotice=null, passageBusy=false;
  function closeViewer(){if(viewer){viewer.style.display='none';if(passageNotice)passageNotice.style.display='flex';}}
  function viewerOpen(){return !!viewer?.isConnected && viewer.style.display!=='none';}
  function disposeViewer(){passageBusy=false;viewer?.remove();viewer=null;passageNotice?.remove();passageNotice=null;if(viewURL)URL.revokeObjectURL(viewURL);viewURL=null;}

  async function visualize(text,context){
    hideButton();getSelection()?.removeAllRanges();
    if(passageBusy){if(passageNotice)passageNotice.style.display='flex';return;}
    disposeViewer();
    const v=viewer=node('div','','position:fixed;inset:0;z-index:2147483647;pointer-events:none;display:grid;place-items:center;');
    const panel=node('div','','background:var(--cx-surface);color:var(--cx-ink);padding:22px;border:1px solid var(--cx-line);border-radius:16px;box-shadow:0 20px 70px #0009;width:min(800px,90vw);max-height:90vh;overflow:auto;box-sizing:border-box;font:15px/1.5 system-ui;');popupGlass(panel,true);panel.style.position='fixed';panel.style.pointerEvents='auto';v.append(panel);root()?.append(v);
    const notice=passageNotice=node('div','','position:fixed;top:56px;right:16px;z-index:2147483646;display:flex;flex-direction:column;gap:8px;width:min(230px,calc(100vw - 32px));padding:10px;background:var(--cx-surface);color:var(--cx-ink);border:1px solid var(--cx-line);border-radius:12px;box-shadow:0 8px 24px #0006;font:13px/1.4 system-ui;box-sizing:border-box;');
    popupGlass(notice);notice.style.setProperty('writing-mode','horizontal-tb','important');notice.style.setProperty('direction','ltr','important');root()?.append(notice);
    const noticeRow=node('div','','display:flex;align-items:center;gap:6px');const noticeStatus=node('span','Rendering…','flex:1');const minimize=popupButton('−');const dismiss=popupButton('×');noticeRow.append(noticeStatus,minimize,dismiss);notice.append(noticeRow);
    const noticeBody=node('div','','display:grid;gap:8px');const thumb=node('img','','width:100%;max-height:120px;object-fit:contain;border-radius:7px;display:none');const view=popupButton('View details');noticeBody.append(thumb,view);notice.append(noticeBody);
    minimize.onclick=()=>{const hidden=noticeBody.style.display==='none';noticeBody.style.display=hidden?'grid':'none';minimize.textContent=hidden?'−':'+';notice.style.width=hidden?'min(230px,calc(100vw - 32px))':'auto';};
    dismiss.onclick=()=>{if(!passageBusy)disposeViewer();else minimize.click();};
    view.onclick=()=>{v.style.display='grid';notice.style.display='none';};
    v.className=v.className||'cx-ui';notice.classList.add('cx-ui');
    draggablePanel(notice,noticeRow,'notice');
    panel.style.setProperty("writing-mode","horizontal-tb","important");panel.style.setProperty("direction","ltr","important");
    const title=node('div','Passage visualization','font-size:20px;font-weight:600');const closeBtn=popupButton('×');closeBtn.style.float='right';closeBtn.setAttribute('aria-label','Close');closeBtn.onclick=closeViewer;panel.append(closeBtn,title,node('div',text.slice(0,300),'margin:10px 0;opacity:.8'));draggablePanel(panel,title,'viewer');
    const status=node('div');const img=node('img','','display:block;width:100%;max-height:65vh;object-fit:contain;border-radius:10px');const actions=node('div','','display:flex;gap:8px;flex-wrap:wrap;margin-top:10px');panel.append(status,img,actions);
    const details=node('details','','margin-top:14px;border-top:1px solid var(--cx-line);padding-top:12px');
    const summary=node('summary','Generation prompt','cursor:pointer;color:var(--cx-ink-2);font-size:14px');
    const editor=node('textarea','','display:block;width:100%;min-height:130px;resize:vertical;box-sizing:border-box;margin:10px 0;padding:10px;background:var(--cx-hover);color:var(--cx-ink);border:1px solid var(--cx-line);border-radius:8px;font:14px/1.5 system-ui;user-select:text;');
    editor.placeholder='The exact ComfyUI prompt will appear here.';editor.maxLength=12000;
    const copyPrompt=popupButton('Copy prompt');copyPrompt.onclick=async()=>{try{await navigator.clipboard.writeText(editor.value);copyPrompt.textContent='Copied';setTimeout(()=>copyPrompt.textContent='Copy prompt',1200);}catch{editor.focus();editor.select();}};
    details.append(summary,editor,copyPrompt,node('div','Edit the prompt, then Regenerate to use it with a new seed. Clear it to analyze the passage again.','font-size:12px;color:var(--cx-ink-2);margin-top:8px'));panel.append(details);
    let blob=null,busy=false;
    function action(label,fn){const b=popupButton(label);b.onclick=fn;actions.append(b);return b;}
    const regen=action('Regenerate',()=>run(true));const expand=action('Expand',()=>{if(img.requestFullscreen)img.requestFullscreen().catch(()=>{});});
    const bg=action('Set background',()=>{if(!blob)return;aiDisable();if(st.image)URL.revokeObjectURL(st.image);st.image=URL.createObjectURL(blob);Object.assign(st.root.style,{backgroundImage:`url("${st.image}")`,backgroundSize:'cover',backgroundPosition:'center',backgroundAttachment:'fixed'});closeViewer();});
    const saveImage=action('Save',()=>{if(!blob)return;const u=URL.createObjectURL(blob),a=node('a');a.href=u;a.download='novel-passage.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});
    async function run(regenerate){if(busy)return;busy=true;passageBusy=true;closeViewer();noticeStatus.textContent='Submitting illustration…';thumb.style.display='none';dismiss.disabled=true;for(const b of actions.children)b.disabled=true;editor.disabled=true;status.textContent='Queued for AI generation…';try{
      let job=await aiPost('/passage',{text,context,ratio:cfg.passageRatio,settings:cfg.imageSettings,regenerate,prompt:regenerate?(editor.value.trim()||null):null});
      while(v.isConnected && ['queued','generating'].includes(job.status)){status.textContent=job.status==='queued'?'Waiting for GPU…':'Generating illustration…';noticeStatus.textContent=status.textContent;await new Promise(r=>setTimeout(r,1200));if(!v.isConnected)return;job=JSON.parse((await http(AI_URL+'/passage/'+job.key).promise).responseText);}
      if(!v.isConnected)return;if(typeof job.prompt==='string')editor.value=job.prompt;if(job.status!=='ready')throw Error(job.error||'Generation failed');
      const nextBlob=(await http(AI_URL+'/image/'+job.key+'.png',{binary:true}).promise).response;if(!v.isConnected)return;const nextURL=URL.createObjectURL(nextBlob);if(viewURL)URL.revokeObjectURL(viewURL);viewURL=nextURL;blob=nextBlob;img.src=viewURL;thumb.src=viewURL;thumb.style.display='block';noticeStatus.textContent='Illustration ready';view.textContent='View illustration';status.textContent='';
    }catch(e){if(v.isConnected){status.textContent='Visualization failed: '+e.message;noticeStatus.textContent='Generation failed';view.textContent='View error / retry';}}finally{busy=false;if(viewer===v)passageBusy=false;dismiss.disabled=false;editor.disabled=false;regen.disabled=false;for(const b of [expand,bg,saveImage])b.disabled=!blob;}}
    run(false);
  }
  let selecting=false, selectionTimer=0, toolbarSnapshot=null;
  function showSelection(s=selected()) {
    if(!s || !root()) return;
    if(button?.isConnected && toolbarSnapshot?.word===s.word) return;
    const anchor=s.anchor;const chapter=anchor?.closest('.cnr-chapter');const all=[...(chapter?.querySelectorAll('.cnr-sentence')||[])];const index=all.indexOf(anchor);const context=all.slice(Math.max(0,index-5),index+6).map(n=>n.textContent).join('\n');
    hideButton();toolbarSnapshot=s;
    const bar=button=node('div','','position:fixed;z-index:2147483647;background:var(--cx-surface);color:var(--cx-ink);border:1px solid var(--cx-line);border-radius:12px;padding:5px;display:flex;gap:4px;box-shadow:0 8px 24px #0007;font:14px system-ui;user-select:none;');root()?.append(bar);
    bar.className="cnr-selection-actions";bar.style.gap="0";bar.style.padding="4px";popupGlass(bar);bar.style.setProperty('writing-mode','horizontal-tb','important');bar.style.setProperty('direction','ltr','important');
    bar.classList.add('cx-ui');
    const add=(label,fn)=>{const b=node('button',uiTranslate(label));b.type='button';b.dataset.cnrAction=label;b.onclick=e=>{e.preventDefault();e.stopPropagation();clearTimeout(selectionTimer);fn();};bar.append(b);};
    if(anchor)add('Play from here',()=>{const i=st.queue.findIndex(q=>q.element===anchor);hideButton();getSelection()?.removeAllRanges();if(i>=0)jumpTo(i);});
    add('Speak',()=>{speakSnippet(s.word);hideButton();});
    add('Highlight',()=>{annotationCreate(s,false);hideButton();getSelection()?.removeAllRanges();});add('Add note',()=>{annotationCreate(s,true);hideButton();getSelection()?.removeAllRanges();});
    if(cfg.dictionaryEnabled&&cfg.dictionarySelection)add('Lookup',()=>smartLookup(s.word,s.rect.left,s.rect.bottom));
    if(s.word.length<=6000)add('Visualize',()=>visualize(s.word,context));
    add('Wiki',()=>window.open('https://reverend-insanity.fandom.com/wiki/Special:Search?query='+encodeURIComponent(s.word),'_blank','noopener'));bar.lastElementChild.dataset.riWiki='1';
    add('Copy',async()=>{try{await navigator.clipboard.writeText(s.word);hideButton();}catch(e){const t=document.createElement('textarea');t.value=s.word;t.style.cssText='position:fixed;left:0;top:0;opacity:0;';root()?.append(t);t.select();let ok=false;try{ok=document.execCommand('copy');}catch{}finally{t.remove();}if(ok)hideButton();else alert('Unable to copy selected text.');}});
    bar.style.flexWrap="wrap";bar.style.maxWidth="calc(100vw - 16px)";bar.style.left=Math.max(8,Math.min(s.rect.left,innerWidth-bar.offsetWidth-8))+'px';
    {
      const h=bar.offsetHeight,room=innerHeight-8;
      let y=s.rect.top>=h+14?s.rect.top-h-6:s.rect.bottom+6;
      if(matchMedia('(pointer: coarse)').matches){
        // A touch browser draws its own menu (Copy, Select all, Share) just above the selection, or just
        // below it when there is no room above, and the two selection handles hang below the last line.
        // The bar goes where neither is: under the handles, past the menu if the menu has moved down.
        const nativeAbove=s.rect.top>76,handles=40,menu=64;
        y=s.rect.bottom+handles+(nativeAbove?0:menu);
        if(y+h>room)y=nativeAbove?s.rect.top-menu-h-4:room-h;
      }
      bar.style.top=Math.max(8,Math.min(room-h,y))+'px';
    }
    bar.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();clearTimeout(selectionTimer);});
    bar.addEventListener('mousedown',e=>{e.preventDefault();e.stopPropagation();});
    // The buttons are icons; the name shows above (or below) the bar for the one the pointer or keyboard is on.
    bar.classList.toggle('cnr-tip-below',parseFloat(bar.style.top)>s.rect.top);
    for(const b of bar.querySelectorAll('button')){const name=b.textContent;b.setAttribute('aria-label',name);const show=()=>{bar.dataset.tip=name;bar.style.setProperty('--tip-x',b.offsetLeft+b.offsetWidth/2+'px');},hide=()=>{delete bar.dataset.tip;};b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show();});b.addEventListener('pointerleave',hide);b.addEventListener('focus',show);b.addEventListener('blur',hide);}
  }
  const inUI=e=>popup?.contains(e.target)||button?.contains(e.target)||viewer?.contains(e.target)||passageNotice?.contains(e.target);
  const inContent=e=>root()?.querySelector('#cnr-content')?.contains(e.target);
  window.addEventListener('pointerdown',e=>{
    if(inUI(e))return;
    clearTimeout(selectionTimer);selecting=!!inContent(e);hideButton();toolbarSnapshot=null;
    if(selecting)suppressUntil=0;
  },true);
  window.addEventListener('pointerup',e=>{
    if(inUI(e))return;
    const wasSelecting=selecting;selecting=false;
    if(!wasSelecting&&!inContent(e))return;
    const snapshot=selected();
    if(snapshot)suppressUntil=performance.now()+450;
    clearTimeout(selectionTimer);
    selectionTimer=setTimeout(()=>{const current=selected()||snapshot;if(current){suppressUntil=performance.now()+450;showSelection(current);}},30);
  },true);
  window.addEventListener('pointercancel',()=>{selecting=false;clearTimeout(selectionTimer);},true);
  window.addEventListener('click',e=>{
    if(!root()||inUI(e))return;
    // Reader controls keep working while text is selected.
    if(e.target.closest?.('.cx-ui')){close();hideButton();return;}
    const el=sentence(e.target);
    if(el&&cfg.dictionaryEnabled&&cfg.dictionaryAlt&&e.altKey){
      clearTimeout(selectionTimer);e.preventDefault();e.stopImmediatePropagation();const p=point(e,el);if(p?.word)lookup(p.word,e.clientX,e.clientY,p);return;
    }
    if(el&&e.ctrlKey&&!e.altKey&&!e.metaKey){const p=point(e,el);if(p?.word){e.preventDefault();e.stopImmediatePropagation();window.open('https://reverend-insanity.fandom.com/wiki/Special:Search?query='+encodeURIComponent(p.word),'_blank','noopener');return;}}
    const snapshot=selected();
    if(snapshot||(inContent(e)&&performance.now()<suppressUntil)){
      e.preventDefault();e.stopImmediatePropagation();if(snapshot)showSelection(snapshot);return;
    }
    close();hideButton();
  },true);
  document.addEventListener('selectionchange',()=>{
    if(selecting||button?.isConnected||popup?.isConnected||viewerOpen())return;
    // Pointer release owns mouse selections. Also support keyboard selection.
    if(!selected())return;
    clearTimeout(selectionTimer);selectionTimer=setTimeout(()=>{if(!selecting&&!button?.isConnected&&!popup?.isConnected&&!viewerOpen())showSelection();},80);
  });
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape' && (popup?.isConnected || button?.isConnected || viewerOpen())) {
      e.preventDefault();e.stopImmediatePropagation();clearTimeout(selectionTimer);close();hideButton();closeViewer();getSelection()?.removeAllRanges();
    }
  },true);
  return { translate: translateSelection, lookup, visualize, disposePassage() { disposeViewer(); }, dismiss() { clearTimeout(selectionTimer); close(); hideButton(); closeViewer(); }, refresh() { if (!cfg.dictionaryEnabled) {close();hideButton();} else if (!cfg.dictionarySelection) hideButton(); } };
})();

    const themePalettes = {
        original: ['#000000','#e8e8e8','#6496ff','#6496ff','#ffe4ae','#24272e','#eeeeee'],
        paper: ['#f5f6f4','#222724','#2f74c0','#3b82c4','#1d5f99','#ffffff','#222724'],
        amber: ['#21170e','#f0d7ac','#c38d48','#d8a35c','#ffe4ae','#30251a','#f0d7ac'],
        nord: ['#2e3440','#eceff4','#88c0d0','#88c0d0','#a3d9eb','#303846','#eceff4'],
        jade: ['#10271e','#c5e5d2','#65b99b','#65b99b','#a5e8c5','#18382b','#c5e5d2'],
        lavender: ['#241a32','#e4d4f5','#b38ae9','#a078eb','#e8c8ff','#352641','#e4d4f5'],
        sepia: ['#302a23','#e2d3b9','#c4ad87','#c4ad87','#ffe4ae','#342d25','#e2d3b9']
    };
    if(cfg.themePreset==='parchment' || (cfg.background==='#eee0c1' && cfg.foreground==='#493923')) { const keys=['background','foreground','classicHighlightColor','cursorHighlightColor','highlightColor','dictionaryBackground','dictionaryForeground'];keys.forEach((k,i)=>cfg[k]=themePalettes.sepia[i]); }
    const themeKeys=['background','foreground','classicHighlightColor','cursorHighlightColor','highlightColor','dictionaryBackground','dictionaryForeground'];
    function syncTheme() {
        cfg.themePreset = Object.keys(themePalettes).find(k => themeKeys.every((key, i) => String(cfg[key]).toLowerCase() === themePalettes[k][i])) || "custom";
    }

    function getVisibleChapterUrl() {
        if (!st.content) return null;
        if (cfg.navigation === "paginated" && pageChapter?.isConnected) return pageChapter.dataset.url;

        const chapters = [
            ...st.content.querySelectorAll(".cnr-chapter")
        ];

        if (!chapters.length) return null;

        // Use a reading position 35% down the screen.
        const readingY = innerHeight * 0.35;

        let current = chapters[0];

        for (const chapter of chapters) {
            const rect = chapter.getBoundingClientRect();

            if (cfg.orientation==='vertical' ? rect.right >= innerWidth*.65 : rect.top <= readingY) {
                current = chapter;
            } else {
                break;
            }
        }

        return current.dataset.url || null;
    }

    // =====================================
    // Reader lifecycle
    // =====================================

    function closeReader() {
        if(bsOn)bsToggle();
        document.getElementById('cnr-bili-panel')?.remove();
        if (!st.active) return;
        stopFeatures();
        annotationObserver?.disconnect(); annotationObserver=null; cancelAnimationFrame(annotationFrame); annotationFrame=0; window.CSS?.highlights?.delete("cnr-annotation"); annotationPalette.forEach((_, i) => window.CSS?.highlights?.delete("cnr-annotation-" + i));
        clearTimeout(statusHideTimer);
        statusHideTimer = null;
        dictionary.dismiss();
        dictionary.disposePassage();
        clearInterval(readerClockTimer);
        readerClockTimer = null;

        const currentChapterUrl = getVisibleChapterUrl();
        clearPages();
        aiStop();

        st.active = false;
        restoreSiteKeys();
        st.playing = false;
        st.paused = false;

        cancelPlayback();
        clearHighlight();
        clearTimeout(st.timer);

        if (st.scrollHandler) {
            removeEventListener("scroll", st.scrollHandler);
            st.scrollHandler = null;
        }

        st.root?.remove();
        window.__cnrApp?.exit?.();
        document.documentElement.classList.remove("cx-reading");
        document.getElementById("cx-viewport")?.remove();
        st.lastAudio = null;
        document.getElementById("cnr-player")?.remove();

        for (const item of st.hidden) {
            item.node.style.display = item.display;
        }

        st.hidden = [];

        document.documentElement.style.background =
            st.originals.htmlBackground;

        document.body.style.background =
            st.originals.bodyBackground;

        document.documentElement.style.overflow =
            st.originals.overflow;

        document.body.style.display =
            st.originals.bodyDisplay;

        if (st.image) {
            URL.revokeObjectURL(st.image);
            st.image = null;
        }

        st.root = null;
        st.content = null;
        st.toolbar = null;
        st.status = null;
        st.next = null;
        st.count = 0;
        st.loading = false;
        st.queue = [];
        st.index = 0;
        st.chapters.clear();

        document.getElementById(
            "cnr-launch"
        ).style.display = "";
        if (
            currentChapterUrl &&
            currentChapterUrl !== location.href
        ) {
            window.location.assign(currentChapterUrl);
        }
    }


    // Navigation: chapter URLs and chapter-local text anchors, never page numbers.
    let navCatalog = new Map(), navBook = '', navTab = 'toc', navPending = false;
    let navDirectory = '', navDirectoryTried = false, navDirectoryLoaded = false;
    const nt=(en,zh)=>cfg.uiLanguage==='zh'?zh:en;

    const uiWords = {"Paragraph spacing": "段落間距", "Line spacing": "行距", "Reader settings": "閱讀器設定", "Appearance": "外觀", "Reading": "閱讀", "Page turning": "翻頁", "Background": "背景", "Audio & TTS": "音訊與語音朗讀", "Dictionary": "字典", "Keyboard": "鍵盤快捷鍵", "General": "一般", "Interface": "介面", "Interface language": "介面語言", "Search settings…": "搜尋設定…", "Close": "關閉", "Highlight": "標記", "Add note": "新增批註", "Lookup": "查詢", "Visualize": "視覺化", "Copy": "複製", "Annotations": "批註", "Marking style": "標記樣式", "Marking opacity": "標記透明度", "Dotted underline": "點狀底線", "Solid underline": "實線底線", "Hidden": "隱藏", "Content filters": "內容過濾", "Clock": "時鐘", "Status indicator": "狀態提示", "Reader management": "閱讀器管理", "Show status messages": "顯示狀態訊息", "Horizontal layout": "橫向排版", "Vertical layout": "直向排版", "Speech synthesis": "語音合成", "Playback highlighting": "朗讀標記", "Lookup gestures": "查詢手勢", "Definitions": "釋義", "Popup appearance": "彈窗外觀", "Page gestures": "翻頁手勢", "Animation": "動畫", "Navigation behaviour": "導航行為", "Passage visualization": "段落視覺化", "Export settings": "匯出設定", "Import settings": "匯入設定", "Reset preferences": "重設偏好", "Bookmark added": "已新增書籤", "Bookmark removed": "已移除書籤", "Show more": "顯示更多", "No matching chapters": "沒有符合的章節", "No matching bookmarks": "沒有符合的書籤", "Horizontal": "橫向", "Vertical": "直向", "Continuous": "連續", "Paginated": "分頁", "Font size": "字體大小", "Font": "字體", "Theme": "主題", "Orientation": "方向", "Navigation": "導航", "Speed": "速度", "Voice": "語音", "Sentence": "句子", "Word / phrase": "詞語", "Character": "字元", "Automatic": "自動", "Enable paginated reading": "啟用分頁閱讀", "Play": "播放", "Pause": "暫停", "Exit": "離開", "Edit": "編輯", "Cancel": "取消", "Save": "儲存", "Show page navigator": "顯示頁面導航", "Show page number": "顯示頁碼", "Show spread divider": "顯示跨頁分隔線", "Automatic page turns during TTS": "朗讀時自動翻頁", "Touchscreen swipes": "觸控滑動", "Touchpad / mouse wheel page turns": "觸控板／滑鼠滾輪翻頁", "Activation distance": "啟動距離", "Curl resistance": "翻頁阻力", "Completion threshold": "完成門檻", "Gesture release delay": "手勢釋放延遲", "Column spacing": "欄距", "Top margin (continuous)": "上邊距（連續）", "Bottom margin (continuous)": "下邊距（連續）", "Highlight style": "標記樣式", "Soft": "柔和", "Borderless": "無邊框", "Compact": "緊湊", "Image aspect ratio": "圖片長寬比", "Reverse arrow navigation in vertical reading": "直向閱讀時反轉方向鍵"};
    function uiTranslate(value){const t=String(value);return cfg.uiLanguage==='zh'?(uiWords[t.trim()]||t):t;}
    const uiOriginal=new WeakMap();
    Object.assign(uiWords, { "Play from here": "從此播放", "Speak": "朗讀", "Close now": "立即關閉", "Playback source": "播放來源", "Text-to-speech": "語音朗讀" });

    const annotationKey='cnr-annotations-v1';
    const annotationPalette=['#c9ad68','#83ad90','#87a9d4','#bd8db5','#c58c79'];
    const annotationColour=a=>Number.isInteger(a.color)&&a.color>=0&&a.color<5?a.color:0;
    function annotationAlpha(){return (cfg[{dotted:'annotationDottedOpacity',solid:'annotationSolidOpacity',highlight:'annotationHighlightOpacity'}[cfg.annotationStyle]]??35)/100;}
    function annotationInk(i){const h=annotationPalette[i];return `rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${annotationAlpha()})`;}
    function annotations(){const saved=readStore(annotationKey,[]);return Array.isArray(saved)?saved:[]}
    function annotationSave(items){try{if(!writeStore(annotationKey,items))throw 0;navIndicators();if(st.root?.querySelector('#cnr-navigation.open'))navRender();return true}catch{setStatus(nt('Annotation storage unavailable','無法儲存批註'));return false}}
    function annotationCreate(s,note){
        const section=s.range.startContainer.parentElement?.closest('.cnr-chapter');
        if(!section||!section.contains(s.range.endContainer)){setStatus(nt('Select text within one chapter','請選取同一章內的文字'));return;}
        const pre=document.createRange();pre.selectNodeContents(section);pre.setEnd(s.range.startContainer,s.range.startOffset);
        const start=pre.toString().length,quote=s.range.toString();
        const items=[...section.querySelectorAll('.cnr-sentence')];const anchor=items.find(n=>n.contains(s.range.startContainer))||s.anchor;
        const m={id:Date.now().toString(36)+Math.random().toString(36).slice(2),book:navBook,url:section.dataset.url,title:section.querySelector('h2')?.textContent||'',line:Math.max(0,items.indexOf(anchor)),anchorQuote:anchor?.textContent.trim(),quote,start,note:'',created:Date.now()};
        const existing=annotations().find(a=>a.url===m.url&&a.start===start&&a.quote===quote);if(existing){if(note)annotationEdit(existing);return;}
        if(note)annotationEdit(m);else if(annotationSave([...annotations(),m]))setStatus(nt('Highlight saved','已儲存標記'));
    }
    let annotationObserver=null, annotationFrame=0;
    function scheduleAnnotationRefresh(){
        if(annotationFrame)return;
        annotationFrame=requestAnimationFrame(()=>{annotationFrame=0;if(st.active)annotationRanges();});
    }
    function navIcon(b,type){b.innerHTML=type==='trash'?'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 10v7M14 10v7"/></svg>':'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 3h12v18l-6-4-6 4z"/></svg>';}
    function navSequence(url){try{const u=new URL(url);const m=u.pathname.match(/\/read\/\d+\/p(\d+)\.html$/i);return /ixdzs\.tw$/.test(u.hostname)&&m?Number(m[1]):null;}catch{return null;}}
    function navNumber(title){const m=title.match(/第\s*([\d零〇一二三四五六七八九十百千萬万兩两]+)\s*[章節节回]/);if(!m)return Infinity; if(/^\d+$/.test(m[1]))return +m[1];let total=0,part=0,d=0;const digits='零一二三四五六七八九';for(const c of m[1]){if('萬万'.includes(c)){total+=(part+d)*10000;part=d=0;}else if('十百千'.includes(c)){part+=(d||1)*({十:10,百:100,千:1000}[c]);d=0;}else d='兩两'.includes(c)?2:Math.max(0,digits.indexOf(c));}return total+part+d;}
    const navStorage = 'cnr-bookmarks-v1';
    function navMarks() { const saved=readStore(navStorage,[]); return Array.isArray(saved)?saved:[]; }
    function navSave(marks) { try { if(!writeStore(navStorage,marks))throw 0; return true; } catch { setStatus('Bookmark storage unavailable'); return false; } }
    function navBookKey(url) { const u=new URL(url); return u.origin+u.pathname.replace(/\/[^/]+\/?$/, '/'); }
    function navCollect(doc, base, directory=false) {
        const origin=new URL(base).origin;
        const candidates=[];
        for(const a of doc.querySelectorAll('a[href]')) {
            const url=urlOf(a.getAttribute('href'),base), title=clean(a.textContent);
            if(!url || new URL(url).origin!==origin) continue;
            if(/^(?:章節目錄|章节目录|章節列表|章节列表|目錄|目录|目錄頁|目录页|小說目錄|小说目录|返回目錄|返回目录|返回列表|全部章節|全部章节|書籍詳情|书籍详情|書籍信息|书籍信息|返回書頁|返回书页|返回書籍|返回书籍|書頁|书页)$/.test(title) && url!==base) navDirectory=url;
            if(validChapter(url) && navBookKey(url)===navBook && Number.isFinite(navNumber(title)) && title.length<180) candidates.push({url,title,a});
        }
        if(directory){
            // Prefer the container holding the largest concentration of chapter links.
            const counts=new Map();for(const c of candidates){for(let n=c.a.parentElement;n&&n!==doc.body;n=n.parentElement)counts.set(n,(counts.get(n)||0)+1);}
            const best=[...counts].sort((a,b)=>b[1]-a[1])[0];
            if(best&&best[1]>=3){const entries=candidates.filter(c=>best[0].contains(c.a));const nums=entries.map(c=>navSequence(c.url)??navNumber(c.title));const unique=[...new Set(nums)].sort((a,b)=>a-b);navDirectoryLoaded=unique.length>1&&unique.every((n,i)=>!i||n===unique[i-1]+1);if(navDirectoryLoaded){navCatalog=new Map(entries.map(c=>[c.url,c.title]));for(const section of st.content.querySelectorAll(".cnr-chapter"))navCatalog.set(section.dataset.url,section.querySelector("h2")?.textContent||section.dataset.url);}else if(!navDirectoryLoaded){/* retain verified loaded chapters only */}}
        }
    }

    // =====================================
    // One book on several websites
    // =====================================
    // Each website names the same novel and its chapters a little differently, so a book is recognised by its
    // title (traditional and simplified treated alike), a chapter by its number, and a passage by its text with
    // punctuation and script ignored. Records stay under the website they were made on; the reader on another
    // site finds them through the book's list of sites.

    const BOOKS_KEY = "cnr-books-v1";

    function bookTitleKey(name) {
        let text = String(name || "");
        try { text = convertScript(text, "simplified"); } catch { }
        return text
            .replace(/[（(【\[][^）)】\]]*[）)】\]]/g, "")
            .replace(/(全文|全集|全本|免费|免費|在线|在線|阅读|閱讀|小说|小說|最新章节|最新章節|完整版|无弹窗|無彈窗|txt|作品|官方)/gi, "")
            .replace(/[^\p{L}\p{N}]/gu, "")
            // 蠱 and 蟲 (蛊, 虫) are written for one another in the same title on different sites.
            .replace(/[蠱蛊蟲虫]/g, "虫")
            .toLowerCase();
    }

    // Every name key a book is known by: the ones learnt, its title, and the names its sites gave it.
    function groupKeys(group) {
        return new Set([...(group.keys || []), bookTitleKey(group.title), ...Object.values(group.sites || {}).map(s => bookTitleKey(s.name))].filter(Boolean));
    }

    function bookRegistry() {
        const registry = readStore(BOOKS_KEY, null);
        return registry && registry.groups && registry.index ? registry : { groups: {}, index: {} };
    }

    // Called once per page: remember that this website holds this book, and which book it is.
    function registerBook(name = bookTitle(), learnt = false) {
        try {
            repairBooks();
            const registry = bookRegistry();
            const key = bookTitleKey(name);
            const usable = key && key !== bookTitleKey(location.hostname.replace(/^www\./, "")) && !/^(首頁|首页|home|index)$/i.test(name);
            let id = registry.index[navBook];
            const old = registry.groups[id];
            // Filed under a name that does not fit this page (the site's own name, "首頁", another book): take it out.
            if (old && !old.manual) {
                const wrong = usable ? !groupKeys(old).has(key) : Object.keys(old.sites).length > 1;
                if (wrong) {
                    delete old.sites[navBook];
                    if (!Object.keys(old.sites).length) delete registry.groups[id];
                    delete registry.index[navBook];
                    id = null;
                }
            }
            if (!id || !registry.groups[id]) {
                id = (usable && Object.keys(registry.groups).find(g => groupKeys(registry.groups[g]).has(key))) || (usable ? key : navBook);
                registry.groups[id] = registry.groups[id] || { title: name, keys: [], sites: {} };
                registry.index[navBook] = id;
            }
            const group = registry.groups[id];
            if (usable && !group.manual && !(group.keys || (group.keys = [])).includes(key)) group.keys.push(key);
            group.sites[navBook] = { host: location.hostname.replace(/^www\./, ""), name: usable ? name : (group.sites[navBook]?.name || name), seen: Date.now(), ...(group.sites[navBook]?.probed ? { probed: group.sites[navBook].probed } : {}) };
            if (!group.title || (usable && !group.manual && bookTitleKey(group.title) !== key && Object.keys(group.sites).length === 1)) group.title = usable ? name : group.title || name;
            writeStore(BOOKS_KEY, registry);
            return usable;
        } catch (error) { console.warn("[Novel Reader] Could not register the book", error); return false; }
    }

    // The book's cover picture, from its own page.
    function bookCover(doc, loc) {
        const bad = /logo|icon|favicon|avatar|banner|nocover|no-cover|default|placeholder|blank|loading|sprite/i;
        const pick = el => ["data-original", "data-src", "data-lazy-src", "src"].map(a => el.getAttribute(a)).find(v => v && !/^data:/i.test(v));
        const urls = [doc.querySelector('meta[property="og:image"],meta[name="og:image"],meta[name="twitter:image"]')?.content,
            ...[...doc.querySelectorAll('.cover img,.book-cover img,.bookcover img,.bookimg img,.book-img img,.book_img img,.pic img,.thumb img,#fmimg img,.novel-cover img,.info img,.book-info img,.detail img,img[class*="cover"],img[src*="cover"],img[data-src*="cover"],img[data-original*="cover"]')].map(pick)];
        for (const raw of urls) {
            if (!raw || bad.test(raw)) continue;
            try { const url = new URL(raw, loc.href); if (/^https?:$/.test(url.protocol)) return url.href; } catch { }
        }
        return "";
    }

    // A chapter page that does not say which book it belongs to: the book's own page usually does.
    async function learnBookName() {
        try {
            const registry = bookRegistry(), group = registry.groups[registry.index[navBook]], site = group?.sites[navBook];
            if (!site) return;
            const key = bookTitleKey(site.name);
            const named = key && key !== bookTitleKey(location.hostname.replace(/^www\./, "")) && !/^(首頁|首页|home|index)$/i.test(site.name);
            const needName = !named && !(site.probed && Date.now() - site.probed < 864e5);
            const needCover = !group.cover && !(site.coverProbed && Date.now() - site.coverProbed < 6048e5);
            if (!needName && !needCover) return;
            if (needName) site.probed = Date.now();
            if (needCover) site.coverProbed = Date.now();
            writeStore(BOOKS_KEY, registry);
            const folder = new URL(location.pathname.replace(/[^/]*$/, ""), location.origin).href;
            const tries = [...new Set([location.hostname.endsWith("novel543.com") ? new URL("dir", location.href).href : "", folder, navDirectory].filter(u => u && u !== location.href))];
            let wantName = needName, wantCover = needCover;
            for (const url of tries) {
                if (!wantName && !wantCover) break;
                try {
                    const doc = new DOMParser().parseFromString((await http(url).promise).responseText, "text/html");
                    const loc = new URL(url);
                    if (wantName) {
                        const name = bookTitle(doc, loc, true);
                        if (name && bookTitleKey(name) !== bookTitleKey(location.hostname.replace(/^www\./, "")) && registerBook(name, true)) wantName = false;
                    }
                    if (wantCover) {
                        const cover = bookCover(doc, loc);
                        if (cover) {
                            const fresh = bookRegistry(), mine = fresh.groups[fresh.index[navBook]];
                            if (mine) { mine.cover = cover; writeStore(BOOKS_KEY, fresh); wantCover = false; }
                        }
                    }
                } catch { }
            }
            if (st.root) navRender();
        } catch { }
    }

    // Two folders on one website are two books, whatever name they were once filed under.
    function repairBooks() {
        const registry = bookRegistry();
        let changed = false;
        for (const [id, group] of Object.entries(registry.groups)) {
            const hosts = Object.values(group.sites || {}).map(s => s.host);
            if (group.joined || Object.keys(group.sites || {}).length < 2 || new Set(hosts).size === hosts.length) continue;
            unlinkBook(id); changed = true;
        }
        return changed;
    }

    // Every website key that holds this book, this one included.
    function bookSiblings() {
        const registry = bookRegistry(), id = registry.index[navBook];
        return new Set([navBook, ...Object.keys(registry.groups[id]?.sites || {})]);
    }

    function siteHost(book) {
        const registry = bookRegistry();
        return registry.groups[registry.index[book]]?.sites[book]?.host || (() => { try { return new URL(book).hostname.replace(/^www\./, ""); } catch { return ""; } })();
    }

    // The same book, entered by hand: move every site of one book into the other.
    function linkBooks(fromId, toId) {
        const registry = bookRegistry();
        const from = registry.groups[fromId], to = registry.groups[toId];
        if (!from || !to || fromId === toId) return;
        Object.assign(to.sites, from.sites);
        to.manual = true;
        to.joined = true;
        to.cover = to.cover || from.cover;
        to.keys = [...new Set([...(to.keys || []), ...(from.keys || [])])];
        for (const book of Object.keys(from.sites)) registry.index[book] = toId;
        delete registry.groups[fromId];
        writeStore(BOOKS_KEY, registry);
    }

    // Name a book by hand. A name already used by another book joins the two.
    function renameBook(id, name) {
        name = clean(name);
        const key = bookTitleKey(name);
        if (!name || !key) return;
        const registry = bookRegistry();
        // Books read before they were registered (an imported library) get their entry now.
        for (const entry of readChapterHistory()) {
            if (registry.index[entry.book] && registry.groups[registry.index[entry.book]]) continue;
            const own = entry.book, nameKey = bookTitleKey(entry.name);
            registry.groups[own] = registry.groups[own] || { title: entry.name, keys: nameKey ? [nameKey] : [], sites: {} };
            registry.groups[own].sites[own] = { host: siteHost(own), name: entry.name, seen: entry.time };
            registry.index[own] = own;
        }
        const group = registry.groups[id];
        if (!group) return;
        const other = Object.keys(registry.groups).find(g => g !== id && groupKeys(registry.groups[g]).has(key));
        group.title = name;
        group.keys = [key];
        group.manual = true;
        writeStore(BOOKS_KEY, registry);
        if (other) { linkBooks(id, other); const merged = bookRegistry(); if (merged.groups[other]) { merged.groups[other].title = name; writeStore(BOOKS_KEY, merged); } }
    }

    // Split a book back into one book per website.
    function unlinkBook(id) {
        const registry = bookRegistry(), group = registry.groups[id];
        if (!group) return;
        delete registry.groups[id];
        for (const [book, site] of Object.entries(group.sites)) {
            const own = book;
            const own_key = bookTitleKey(site.name);
            registry.groups[own] = { title: site.name || group.title, keys: own_key && own_key !== bookTitleKey(siteHost(book)) ? [own_key] : [], sites: { [book]: site } };
            registry.index[book] = own;
        }
        writeStore(BOOKS_KEY, registry);
    }

    // ---------- Finding a passage again on another site ----------

    // The letters and digits of a text, in simplified script, and where each came from.
    function looseText(text) {
        let source = String(text || "");
        const convert = converterFor("simplified");
        if (convert) { try { const converted = convert(source); if (converted.length === source.length) source = converted; } catch { } }
        let out = "";
        const at = [];
        for (let i = 0; i < source.length; i++) if (/[\p{L}\p{N}]/u.test(source[i])) { out += source[i]; at.push(i); }
        return { text: out, at };
    }

    const looseMemo = new WeakMap();
    function looseFind(section, quote) {
        const q = looseText(quote).text;
        if (q.length < 4) return null;
        const full = section.textContent;
        let cached = looseMemo.get(section);
        if (!cached || cached.length !== full.length) looseMemo.set(section, cached = Object.assign(looseText(full), { length: full.length }));
        const i = cached.text.indexOf(q);
        return i < 0 ? null : { start: cached.at[i], end: cached.at[i + q.length - 1] + 1 };
    }

    function looseSentence(items, quote) {
        const q = looseText(quote).text;
        if (q.length < 4) return null;
        const texts = items.map(n => looseText(n.textContent).text);
        let at = texts.indexOf(q);
        if (at < 0) at = texts.findIndex(t => t.length >= 6 && (t.includes(q) || (q.length >= 8 && q.includes(t))));
        return at < 0 ? null : items[at];
    }

    // A record made on another site, for the chapter shown in this section.
    function recordBelongsHere(record, section, family) {
        if (record.url === section.dataset.url) return true;
        if (record.book === navBook || !family.has(record.book)) return false;
        const number = navNumber(section.querySelector("h2")?.textContent || "");
        return Number.isFinite(number) && navNumber(record.title || "") === number;
    }

    // The address of the chapter in this site's list that a record from another site points at.
    function localChapterUrl(record) {
        if (record.book === navBook || navCatalog.has(record.url)) return record.url;
        const number = navNumber(record.title || "");
        if (!Number.isFinite(number)) return null;
        for (const [url, title] of navCatalog) if (navNumber(title) === number) return url;
        return null;
    }

    function openRecord(record, mark) {
        const url = localChapterUrl(record);
        if (!url) return setStatus(nt("That chapter is not in this site's list yet. Open Contents first.", "此網站的目錄中還沒有該章，請先開啟目錄。"));
        navJump(url, mark);
    }

    // Chapter numbers also come as "12. Title", "Chapter 12" or "一百二十章" on some websites.
    const navNumberBase = navNumber;
    navNumber = title => {
        const text = String(title || "");
        const number = navNumberBase(text);
        if (Number.isFinite(number)) return number;
        let m = text.match(/^\s*(?:chapter|chap\.?|ch\.?|第)?\s*(\d{1,6})\s*(?:[章節节回话話]|[\s.、．:：_\-—)）]|$)/i);
        if (m) return Number(m[1]);
        m = text.match(/^\s*([零〇一二三四五六七八九十百千萬万兩两]+)\s*[章節节回]/);
        return m ? navNumberBase(`第${m[1]}章`) : Infinity;
    };

    // Many sites cut a long chapter into pages: "第二百零一節：標題 (1/2)", "(2/2)". They are one chapter.
    function chapterPart(title) {
        const text = String(title || "");
        const m = text.match(/\s*[（(]\s*(\d{1,2})\s*[/／]\s*(\d{1,2})\s*[)）]\s*$/);
        return m ? { base: text.slice(0, m.index).trim(), part: +m[1], total: +m[2] } : { base: text.trim(), part: 1, total: 1 };
    }

    // The catalog with a chapter's pages folded into one row.
    function foldedCatalog(rows) {
        const out = [], at = new Map();
        for (const row of rows) {
            const { base, part, total } = chapterPart(row.title);
            const key = total > 1 ? base : row.url;
            if (total > 1 && at.has(key)) { const hit = out[at.get(key)]; hit.urls.push(row.url); hit.total = Math.max(hit.total, total); continue; }
            at.set(key, out.length);
            out.push({ url: row.url, title: total > 1 ? base : row.title, urls: [row.url], total });
        }
        return out;
    }

    // ---------- Where the library lives ----------

    // One line under History: which storage this page reads, and how much is in it. The same script on two websites
    // shows the same numbers; different numbers mean the websites are not sharing one library.
    function libraryNote(list) {
        const registry = bookRegistry();
        const count = key => { const v = readStore(key, null); return Array.isArray(v) ? v.length : v && typeof v === "object" ? Object.keys(v).length : 0; };
        const info = typeof GM_info !== "undefined" ? GM_info.script || {} : {};
        const id = String(info.uuid || "").slice(0, 6);
        const text = nt(
            `Library: ${sharedStore ? "shared by all websites" : "this website only"} · ${plural(Object.keys(registry.groups).length, "book")}, ${plural(count("cnr-chapters-v1"), "chapter")} read, ${plural(count("cnr-annotations-v1"), "note")}` + (info.version ? ` · script ${info.version}${id ? " #" + id : ""}` : ""),
            `資料庫：${sharedStore ? "所有網站共用" : "僅此網站"} · ${Object.keys(registry.groups).length} 本書、已讀 ${count("cnr-chapters-v1")} 章、${count("cnr-annotations-v1")} 則批註` + (info.version ? ` · 腳本 ${info.version}${id ? " #" + id : ""}` : ""));
        list.append(Object.assign(el("p", text), { className: "cx-history-hint cx-library-note" }));
    }

    // A backup file's book list, folded into this one.
    function mergeBooks(incoming) {
        if (!incoming || typeof incoming !== "object" || !incoming.groups) return;
        const registry = bookRegistry();
        for (const [id, group] of Object.entries(incoming.groups)) {
            const mine = registry.groups[id];
            if (!mine) { registry.groups[id] = group; continue; }
            mine.sites = { ...(group.sites || {}), ...(mine.sites || {}) };
            if (!mine.cover && group.cover) mine.cover = group.cover;
            if (group.manual && !mine.manual) { mine.manual = true; mine.title = group.title; }
            if (group.joined) mine.joined = true;
        }
        for (const [site, id] of Object.entries(incoming.index || {})) if (!registry.index[site] && registry.groups[id]) registry.index[site] = id;
        writeStore(BOOKS_KEY, registry);
    }

    // =====================================
    // v3 library drawer: contents, bookmarks, notes, search, history
    // =====================================

    const NAV_TABS = [
        ["toc", "Contents", "目錄", "list"],
        ["marks", "Bookmarks", "書籤", "bookmark"],
        ["annotations", "Notes", "批註", "note"],
        ["search", "Search", "搜尋", "search"],
        ["recent", "History", "紀錄", "clockface"]
    ];
    let navReversed = false, navQueries = {};

    function downloadFile(name, content, type = "application/json") {
        const url = URL.createObjectURL(new Blob([content], { type }));
        const a = el("a");
        a.href = url;
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function pickFile(handler) {
        const input = el("input");
        input.type = "file";
        input.accept = ".json,application/json";
        input.onchange = async () => {
            if (input.files?.[0]) handler(await input.files[0].text());
        };
        input.click();
    }

    function validAnnotation(a) {
        return a && typeof a.id === "string" && typeof a.url === "string" && typeof a.quote === "string"
            && typeof a.book === "string" && Number.isInteger(a.start);
    }

    function validMark(m) {
        return m && typeof m.id === "string" && typeof m.url === "string" && typeof m.quote === "string"
            && typeof m.book === "string" && Number.isInteger(m.line);
    }

    function mergeById(current, incoming) {
        const map = new Map(current.map(a => [a.id, a]));
        for (const a of incoming) if (!map.has(a.id)) map.set(a.id, a);
        return [...map.values()];
    }

    function exportNotesMarkdown(items) {
        const sorted = [...items].sort((a, b) => navNumber(a.title) - navNumber(b.title) || a.start - b.start);
        let text = `# ${bookTitle()}\n`;
        let chapter = null;
        for (const a of sorted) {
            if (a.url !== chapter) { chapter = a.url; text += `\n## ${a.title}\n<${a.url}>\n`; }
            text += `\n> ${a.quote.replace(/\n+/g, "\n> ")}\n`;
            if (a.note) text += `\n${a.note}\n`;
        }
        downloadFile("reader-notes.md", text, "text/markdown");
    }

    function annotateSentence(element) {
        if (!element) return;
        const range = document.createRange();
        range.selectNodeContents(element);
        annotationCreate({ range, anchor: element }, true);
    }

    function navMarkRemove(mark) {
        if (!navSave(navMarks().filter(x => x.id !== mark.id))) return;
        navIndicators();
        navRender();
        offerAction(nt("Bookmark removed", "已移除書籤"), nt("Undo", "復原"), () => {
            navSave(mergeById(navMarks(), [mark]));
            navIndicators();
            navRender();
        });
    }

    function annotationRemove(note) {
        if (!annotationSave(annotations().filter(a => a.id !== note.id))) return;
        offerAction(nt("Note deleted", "已刪除批註"), nt("Undo", "復原"), () => annotationSave(mergeById(annotations(), [note])));
    }

    function annotationEdit(m) {
        const panel = st.root.querySelector("#cnr-navigation");
        navOpen("annotations", true);
        const list = panel.querySelector(".cnr-nav-list");
        list.replaceChildren();
        const editor = el("div");
        editor.className = "cnr-note-editor";
        list.append(editor);
        editor.append(el("blockquote", m.quote));
        let color = annotationColour(m);
        const palette = el("div");
        palette.className = "cx-swatches";
        annotationPalette.forEach((c, i) => {
            const b = button(palette, "", () => {
                color = i;
                [...palette.children].forEach((x, j) => x.setAttribute("aria-pressed", String(j === i)));
            });
            b.style.setProperty("--swatch", c);
            b.title = nt(["Gold", "Green", "Blue", "Purple", "Rose"][i], ["金", "綠", "藍", "紫", "玫瑰"][i]);
            b.setAttribute("aria-label", b.title);
            b.setAttribute("aria-pressed", String(i === color));
        });
        editor.append(palette);
        const input = el("textarea");
        input.value = m.note || "";
        input.placeholder = nt("Write your thoughts…", "寫下你的想法…");
        input.rows = 7;
        editor.append(input);
        const actions = el("div");
        actions.className = "cx-chips";
        editor.append(actions);
        const commit = () => {
            if (annotationSave([...annotations().filter(a => a.id !== m.id), { ...m, color, note: input.value, modified: Date.now() }])) {
                navRender();
                setStatus(nt("Note saved", "批註已儲存"));
            }
        };
        textButton(actions, nt("Save note", "儲存批註"), commit, "primary");
        textButton(actions, nt("Cancel", "取消"), navRender);
        input.onkeydown = event => {
            if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); commit(); }
        };
        input.focus();
    }

    function navLabels() {
        rebuildChrome("general");
    }

    function emptyState(list, text, label, run) {
        const box = el("div");
        box.className = "cx-empty";
        box.append(el("p", text));
        if (label) textButton(box, label, run);
        list.append(box);
    }

    function navRow(list, className = "") {
        const row = el("div");
        row.className = "cnr-nav-row " + className;
        list.append(row);
        return row;
    }

    // ---------- Search inside loaded chapters ----------

    function findInText(query) {
        const panel = st.root?.querySelector("#cnr-navigation");
        if (!panel) return;
        navQueries.search = query;
        panel.querySelector("input[type=search]").value = query;
        navRender();
    }

    function renderSearch(list, meta, query) {
        const chapters = st.content.querySelectorAll(".cnr-chapter").length;
        const more = () => {
            if (!st.next) return;
            const b = textButton(list, nt("Load the next chapter and search again", "載入下一章並再次搜尋"), async () => {
                b.disabled = true;
                await loadChapter(st.next);
                navRender();
            }, "wide");
        };
        if (!query) {
            meta.textContent = nt(plural(chapters, "loaded chapter"), `已載入 ${chapters} 章`);
            emptyState(list, nt("Find a name, a phrase or a place in the loaded chapters. Simplified and traditional characters both match.", "在已載入章節中搜尋人名、詞句或地點，簡繁體皆可。"));
            return;
        }
        // Normalise both sides so punctuation-insensitive, script-insensitive matching works.
        const needle = bsNorm(query);
        const hits = [];
        let total = 0;
        st.queue.forEach((item, index) => {
            let at = item.text.toLowerCase().indexOf(query.toLowerCase());
            if (at < 0 && !(needle && bsNorm(item.text).includes(needle))) return;
            total++;
            if (hits.length < 200) hits.push({ item, index, at });
        });
        meta.textContent = nt(`${plural(total, "matching sentence")} in ${plural(chapters, "chapter")}`, `${chapters} 章中有 ${total} 句相符`);
        let section = null;
        for (const { item, index, at } of hits) {
            const parent = item.element.closest(".cnr-chapter");
            if (parent !== section) {
                section = parent;
                list.append(el("h3", section.querySelector("h2")?.textContent || ""));
            }
            const row = navRow(list);
            const b = button(row, "", () => {
                seekTo(index, { play: false });
                if (innerWidth <= 720) st.root.querySelector("#cnr-navigation").classList.remove("open");
            });
            b.className = "cnr-nav-quote";
            if (at >= 0) {
                b.append(document.createTextNode(item.text.slice(0, at)), el("mark", item.text.slice(at, at + query.length)), document.createTextNode(item.text.slice(at + query.length)));
            } else b.textContent = item.text;
        }
        if (!total) emptyState(list, nt("No sentence matches. Try a shorter phrase.", "沒有相符句子，請嘗試較短的詞語。"));
        more();
    }

    // ---------- History ----------

    // History is grouped by book, because one book can be read on several websites; a switch shows it by day instead.
    let navHistory = { view: "book", open: null, renaming: null, merging: null, shown: 30 };

    function renderRecent(list, meta, query, tools) {
        const today = readingMinutes(1), week = readingMinutes(7);
        meta.textContent = nt(`${today} min today, ${week} min in the last 7 days`, `今日 ${today} 分鐘，近 7 天 ${week} 分鐘`);
        if (tools) {
            textButton(tools, nt("By book", "按書籍"), () => { navHistory.view = "book"; navRender(); }, navHistory.view === "book" ? "chip selected" : "chip");
            textButton(tools, nt("By day", "按日期"), () => { navHistory.view = "day"; navRender(); }, navHistory.view === "day" ? "chip selected" : "chip");
        }
        repairBooks();
        const registry = bookRegistry();
        const groupOf = book => registry.index[book] || book;
        // The pages of one chapter are one entry: the page read last, and how far through the whole chapter.
        const folded = new Map();
        for (const v of readChapterHistory().filter(v => `${v.name} ${v.title}`.toLowerCase().includes(query))) {
            const { base, part, total } = chapterPart(v.title);
            const key = v.book + "|" + (total > 1 ? base : v.url);
            const whole = Math.round(((part - 1) + (v.percent || 0) / 100) / total * 100);
            const hit = folded.get(key);
            if (!hit) folded.set(key, { ...v, title: total > 1 ? base : v.title, part, total, percent: whole, pages: [v] });
            else { hit.pages.push(v); if (v.time > hit.time) Object.assign(hit, { url: v.url, line: v.line, quote: v.quote, time: v.time, part, percent: whole }); }
        }
        const all = [...folded.values()].sort((a, b) => b.time - a.time);
        const hosts = new Set(all.map(v => siteHost(v.book)));
        const timeText = (time, withDate) => new Date(time).toLocaleString(cfg.uiLanguage === "zh" ? "zh-TW" : undefined, withDate ? { dateStyle: "medium", timeStyle: "short" } : { timeStyle: "short" });

        const chapterRow = (entry, extra = "", parent = list) => {
            const row = navRow(parent, "cnr-saved-row");
            const b = button(row, "", () => openSavedChapter(entry));
            b.className = "cnr-nav-entry cx-history";
            const title = el("strong", entry.title || entry.name);
            const source = [entry.name && !String(entry.title).includes(entry.name) ? entry.name : "", hosts.size > 1 ? siteHost(entry.book) : ""].filter(Boolean).join(" · ");
            const bar = el("i");
            bar.style.setProperty("--fill", (entry.percent || 0) + "%");
            bar.title = (entry.percent || 0) + "%";
            const where = entry.total > 1 ? nt(` · part ${entry.part} of ${entry.total}`, ` · 第 ${entry.part}/${entry.total} 頁`) : "";
            b.append(title, ...(source ? [el("span", source)] : []), bar, el("small", extra + timeText(entry.time, !extra) + where + " · " + (entry.percent || 0) + "%"));
            const del = iconButton(row, "trash", nt("Remove from history", "從紀錄移除"), () => {
                const log = readStore(CHAPTERS_KEY, {});
                const progress = readProgress();
                for (const page of entry.pages) {
                    delete log[page.book + "|" + page.url];
                    if (progress[page.book]?.url === page.url) delete progress[page.book];
                }
                writeStore(CHAPTERS_KEY, log);
                writeStore(PROGRESS_KEY, progress);
                navRender();
            }, "mini");
            del.classList.add("cnr-nav-delete");
        };

        if (navHistory.view === "day") {
            const dayLabel = time => {
                const date = new Date(time), midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
                const ago = Math.round((midnight(new Date()) - midnight(date)) / 864e5);
                return ago === 0 ? nt("Today", "今天") : ago === 1 ? nt("Yesterday", "昨天") : date.toLocaleDateString(cfg.uiLanguage === "zh" ? "zh-TW" : undefined, { dateStyle: "medium" });
            };
            let lastDay = "";
            for (const entry of all) {
                const day = dayLabel(entry.time);
                if (day !== lastDay) { lastDay = day; const heading = el("div", day); heading.className = "cnr-nav-day"; list.append(heading); }
                chapterRow(entry, " ");
            }
        } else {
            const groups = new Map();
            for (const entry of all) {
                const id = groupOf(entry.book);
                if (!groups.has(id)) groups.set(id, { id, entries: [] });
                groups.get(id).entries.push(entry);
            }
            if (groups.size) list.append(Object.assign(el("p", nt("One card per book. Tap a book to see its chapters, continue, rename or merge it. Books with the same name are combined.", "每本書一張卡片。點書可查看章節、繼續閱讀、重新命名或合併。名稱相同的書會合併。")), { className: "cx-history-hint" }));
            for (const group of groups.values()) {
                const latest = group.entries[0];
                const info = registry.groups[group.id];
                const sites = [...new Set([...Object.values(info?.sites || {}).map(s => s.host), ...group.entries.map(e => siteHost(e.book))])];
                const open = navHistory.open === group.id;
                const card = el("section");
                card.className = "cx-book-card" + (open ? " open" : "");
                list.append(card);
                const head = button(card, "", () => { navHistory.open = open ? null : group.id; navHistory.renaming = null; navHistory.merging = null; navHistory.shown = 30; navRender(); });
                head.className = "cx-book-head";
                head.setAttribute("aria-expanded", String(open));
                const bar = el("i");
                bar.style.setProperty("--fill", (latest.percent || 0) + "%");
                const chevron = el("span");
                chevron.className = "cx-book-chevron";
                const name = info?.title || latest.name || latest.title;
                const cover = el("div");
                cover.className = "cx-cover";
                const tile = () => {
                    cover.replaceChildren(el("b", Array.from(bookTitleKey(name) ? name.replace(/[^\p{L}\p{N}]/gu, "") : name)[0] || "書"));
                    let hue = 0;
                    for (const ch of name) hue = (hue * 31 + ch.charCodeAt(0)) % 360;
                    cover.style.setProperty("--tile", `hsl(${hue} 38% 34%)`);
                    cover.classList.add("blank");
                };
                if (info?.cover) {
                    const img = document.createElement("img");
                    img.alt = "";
                    img.loading = "lazy";
                    img.referrerPolicy = "no-referrer";
                    img.addEventListener("error", tile);
                    img.addEventListener("load", () => { if (img.naturalWidth < 20) tile(); });
                    img.src = info.cover;
                    cover.append(img);
                } else tile();
                const words = el("div");
                words.className = "cx-book-words";
                words.append(Object.assign(el("strong", name), { className: "cx-book-title" }), el("span", nt("Last read: ", "上次讀到：") + latest.title), bar,
                    el("small", `${timeText(latest.time, true)} · ${sites.join(" · ")} · ${nt(plural(group.entries.length, "chapter"), group.entries.length + " 章")}`));
                head.append(cover, words, chevron);
                if (!open) continue;

                const body = el("div");
                body.className = "cx-book-body";
                card.append(body);
                if (navHistory.renaming === group.id) {
                    const form = el("div");
                    form.className = "cx-chips cx-rename";
                    const input = document.createElement("input");
                    input.type = "text";
                    input.value = info?.title || latest.name || "";
                    input.setAttribute("aria-label", nt("Book name", "書名"));
                    const save = () => { renameBook(group.id, input.value); navHistory = { view: "book", open: null, renaming: null, merging: null, shown: 30 }; navRender(); };
                    input.addEventListener("keydown", e => { if (e.key === "Enter") save(); if (e.key === "Escape") { navHistory.renaming = null; navRender(); } });
                    form.append(input);
                    textButton(form, nt("Save", "儲存"), save, "primary");
                    textButton(form, nt("Cancel", "取消"), () => { navHistory.renaming = null; navRender(); });
                    body.append(form, Object.assign(el("p", nt("Type the same name as another book to combine them.", "輸入與另一本書相同的名稱即可合併。")), { className: "cx-history-hint" }));
                    setTimeout(() => input.focus(), 0);
                    continue;
                }
                if (navHistory.merging === group.id) {
                    const others = [...groups.values()].filter(g => g.id !== group.id);
                    body.append(Object.assign(el("p", others.length ? nt("Choose the book this is the same as. Their bookmarks, notes and history are then shared.", "選擇相同的書，書籤、批註與紀錄便會共用。") : nt("There is no other book to combine with.", "沒有其他可合併的書。")), { className: "cx-history-hint" }));
                    for (const other of others) {
                        const pick = button(body, "", () => { linkBooks(group.id, other.id); navHistory = { view: "book", open: other.id, renaming: null, merging: null, shown: 30 }; navRender(); });
                        pick.className = "cx-book-pick";
                        const otherSites = [...new Set(other.entries.map(e => siteHost(e.book)))].join(" · ");
                        pick.append(el("strong", registry.groups[other.id]?.title || other.entries[0].name), el("small", `${otherSites} · ${other.entries[0].title}`));
                    }
                    textButton(body, nt("Cancel", "取消"), () => { navHistory.merging = null; navRender(); });
                    continue;
                }
                const actions = el("div");
                actions.className = "cx-chips";
                body.append(actions);
                textButton(actions, nt("Continue reading", "繼續閱讀"), () => openSavedChapter(latest), "primary");
                textButton(actions, nt("Rename", "重新命名"), () => { navHistory.renaming = group.id; navRender(); }, "chip");
                textButton(actions, nt("Merge with…", "合併…"), () => { navHistory.merging = group.id; navRender(); }, "chip");
                if (Object.keys(info?.sites || {}).length > 1) textButton(actions, nt("Split by website", "按網站分開"), () => { unlinkBook(group.id); navHistory.open = null; navRender(); }, "chip");
                textButton(actions, nt("Clear from history", "從紀錄清除"), () => {
                    const log = readStore(CHAPTERS_KEY, {});
                    for (const entry of group.entries) for (const page of entry.pages) delete log[page.book + "|" + page.url];
                    writeStore(CHAPTERS_KEY, log);
                    navHistory.open = null;
                    navRender();
                }, "chip");
                const chapters = el("div");
                chapters.className = "cx-book-chapters";
                body.append(chapters);
                for (const entry of group.entries.slice(0, navHistory.shown)) chapterRow(entry, "", chapters);
                if (group.entries.length > navHistory.shown) textButton(chapters, nt("Show more", "顯示更多"), () => { navHistory.shown += 60; navRender(); }, "chip");
            }
        }
        if (!all.length) emptyState(list, nt("Chapters you read appear here, so you can go back to them.", "讀過的章節會列在這裡，方便回頭閱讀。"));
    }

    // ---------- Rendering ----------

    function navRender() {
        const panel = st.root?.querySelector("#cnr-navigation");
        if (!panel) return;
        const list = panel.querySelector(".cnr-nav-list");
        const input = panel.querySelector("input[type=search]");
        const meta = panel.querySelector(".cnr-nav-meta");
        const raw = input.value.trim(), query = raw.toLowerCase();
        for (const b of panel.querySelectorAll("[data-tab]")) {
            b.classList.toggle("selected", b.dataset.tab === navTab);
            b.setAttribute("aria-selected", String(b.dataset.tab === navTab));
        }
        input.placeholder = {
            toc: nt("Filter chapters", "篩選章節"), marks: nt("Filter bookmarks", "篩選書籤"),
            annotations: nt("Filter notes", "篩選批註"), search: nt("Search the text", "搜尋內文"), recent: nt("Filter history", "篩選紀錄"), offline: nt("Offline audio", "離線音訊")
        }[navTab];
        input.setAttribute("aria-label", input.placeholder);
        input.hidden = false;
        const add = panel.querySelector(".cnr-nav-add");
        add.hidden = navTab !== "marks";
        add.textContent = markTarget()?.classList.contains("cnr-bookmarked")
            ? nt("Remove bookmark from current passage", "移除當前段落書籤")
            : nt("Bookmark current passage", "新增當前書籤");
        const tools = panel.querySelector(".cx-nav-tools");
        tools.replaceChildren();
        const scroll = list.scrollTop;
        list.replaceChildren();

        if (navTab === "search") return renderSearch(list, meta, raw);
        if (navTab === "recent") { renderRecent(list, meta, query, tools); libraryNote(list); return; }

        if (navTab === "annotations") {
            const family = bookSiblings();
            const mine = annotations().filter(m => family.has(m.book));
            textButton(tools, nt("Export Markdown", "匯出 Markdown"), () => exportNotesMarkdown(mine), "chip").disabled = !mine.length;
            textButton(tools, nt("Export backup", "匯出備份"), () => downloadFile("reader-annotations.json", JSON.stringify(annotations(), null, 2)), "chip");
            textButton(tools, nt("Import", "匯入"), () => pickFile(text => {
                try {
                    const incoming = JSON.parse(text);
                    if (!Array.isArray(incoming) || !incoming.every(validAnnotation)) throw Error();
                    annotationSave(mergeById(annotations(), incoming));
                } catch { setStatus(nt("Invalid annotation backup", "無效的批註備份")); }
            }), "chip");
            meta.textContent = nt(plural(mine.length, "note or highlight", "notes and highlights"), `${mine.length} 則批註`);
            const shown = mine.filter(m => `${m.title} ${m.quote} ${m.note}`.toLowerCase().includes(query))
                .sort((a, b) => navNumber(a.title) - navNumber(b.title) || a.start - b.start);
            for (const m of shown) {
                const row = navRow(list, "cnr-saved-row cx-note-row");
                row.style.setProperty("--swatch", annotationPalette[annotationColour(m)]);
                row.append(el("small", m.book === navBook ? m.title : `${m.title} · ${siteHost(m.book)}`));
                button(row, m.quote, () => openRecord(m, { ...m, quote: m.anchorQuote || m.quote })).className = "cnr-nav-quote";
                if (m.note) row.append(el("p", m.note));
                const actions = el("div");
                actions.className = "cnr-annotation-actions";
                iconButton(actions, "edit", nt("Edit note", "編輯批註"), () => annotationEdit(m), "mini");
                iconButton(actions, "trash", nt("Delete note", "刪除批註"), () => annotationRemove(m), "mini");
                row.append(actions);
            }
            if (!shown.length) emptyState(list, mine.length ? nt("No notes match.", "沒有相符的批註。") : nt("Select any text to highlight it or add a note.", "選取任意文字即可標記或新增批註。"));
            list.scrollTop = scroll;
            return;
        }

        const current = getVisibleChapterUrl();
        const family = bookSiblings();
        const marks = navMarks().filter(m => family.has(m.book) || navCatalog.has(m.url));
        if (navTab === "marks") {
            meta.textContent = nt(plural(marks.length, "bookmark"), `${marks.length} 個書籤`);
            const shown = marks.filter(m => `${m.title} ${m.quote || ""}`.toLowerCase().includes(query)).sort((a, b) => b.created - a.created);
            for (const m of shown) {
                const row = navRow(list, "cnr-saved-row");
                button(row, m.book === navBook ? m.title : `${m.title} · ${siteHost(m.book)}`, () => openRecord(m, m)).className = "cnr-nav-entry";
                button(row, m.quote, () => openRecord(m, m)).className = "cnr-nav-quote";
                const del = iconButton(row, "trash", nt("Remove bookmark", "移除書籤"), () => navMarkRemove(m), "mini");
                del.classList.add("cnr-nav-delete");
            }
            if (!shown.length) emptyState(list, marks.length ? nt("No matching bookmarks", "沒有符合的書籤") : nt("Bookmark a passage to return to it later.", "將段落加入書籤，方便日後返回。"));
            list.scrollTop = scroll;
            return;
        }

        const rows = foldedCatalog(sortedCatalog());
        if (navReversed) rows.reverse();
        meta.textContent = `${nt(plural(rows.length, "chapter"), rows.length + " 章")}, ${navDirectoryLoaded ? nt("full directory", "完整目錄") : nt("partial list", "不完整目錄")}, ${st.count} ${nt("loaded", "已載入")}`;
        textButton(tools, navReversed ? nt("Newest first", "最新在前") : nt("Oldest first", "最舊在前"), () => { navReversed = !navReversed; navRender(); }, "chip");
        textButton(tools, nt("Show current", "目前章節"), () => { input.value = ""; navRender(); navShowCurrent(); }, "chip");
        textButton(tools, nt("Save offline…", "離線儲存…"), () => downloadsOpen("text"), "chip");
        const visited = new Set(readProgress()[navBook]?.visited || []);
        const anyIn = (set, m) => m.urls.some(u => set.has(u));
        const loaded = new Set([...st.content.querySelectorAll(".cnr-chapter")].map(s => s.dataset.url));
        const filtered = rows.filter(m => m.title.toLowerCase().includes(query));
        // Start the first batch far enough in that the current chapter is rendered.
        const at = filtered.findIndex(m => m.urls.includes(current));
        let offset = 0;
        const batch = size => {
            for (const m of filtered.slice(offset, offset + size)) {
                const row = navRow(list);
                const here = m.urls.includes(current);
                if (here) row.classList.add("current");
                if (anyIn(visited, m)) row.classList.add("visited");
                const b = button(row, "", () => navJump(m.url));
                b.className = "cnr-nav-entry";
                if (here) b.setAttribute("aria-current", "true");
                b.append(el("span", m.title));
                if (m.total > 1) { const pages = el("small", nt(`${m.total} parts`, `${m.total} 頁`)); pages.className = "cx-parts"; b.append(pages); }
                if (marks.some(x => m.urls.includes(x.url))) {
                    const flag = el("span");
                    navIcon(flag, "bookmark");
                    flag.className = "cnr-chapter-mark";
                    b.append(flag);
                }
                if (anyIn(loaded, m)) {
                    const dot = el("span");
                    dot.className = "cx-loaded";
                    dot.title = nt("Loaded", "已載入");
                    b.append(dot);
                }
            }
            offset += size;
            if (offset < filtered.length) {
                const more = textButton(list, nt("Show more", "顯示更多"), () => { more.remove(); batch(150); }, "wide");
            }
        };
        batch(Math.max(150, at + 50));
        if (!filtered.length) emptyState(list, nt("No matching chapters", "沒有符合的章節"));
        list.scrollTop = scroll;
    }

    function navShowCurrent() {
        const list = st.root?.querySelector("#cnr-navigation .cnr-nav-list");
        const row = list?.querySelector(".cnr-nav-row.current");
        if (row) list.scrollTop += row.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientHeight / 3;
    }

    async function navOpen(tab = "toc", force = false) {
        const root = st.root, panel = root?.querySelector("#cnr-navigation");
        if (!panel) return;
        if (!force && panel.classList.contains("open") && navTab === tab) { panel.classList.remove("open"); return; }
        const wasOpen = panel.classList.contains("open");
        closeLayers("nav");
        const changed = !wasOpen || navTab !== tab;
        navTab = tab;
        panel.classList.add("open");
        showChrome();
        const input = panel.querySelector("input[type=search]");
        input.value = tab === "search" ? navQueries.search || "" : "";
        navRender();
        if (changed) {
            panel.querySelector(".cnr-nav-list").scrollTop = 0;
            if (tab === "toc") navShowCurrent();
            // Focus the search field on desktop; on touch it would open the keyboard.
            if (tab === "search" && matchMedia("(hover: hover)").matches) input.focus({ preventScroll: true });
            else panel.querySelector(`[data-tab="${tab}"]`).focus({ preventScroll: true });
        }
        if (tab === "toc") await navLoadDirectory(root);
    }

    // The book's full contents page, fetched once.
    async function navLoadDirectory(root = st.root) {
        if (navDirectoryTried) return;
        navDirectoryTried = true;
        const directory = /ixdzs\.tw$/.test(location.hostname) ? navBook
            : (navDirectory || (location.hostname.endsWith("novel543.com") ? new URL("dir", location.href).href : ""));
        if (directory && directory !== location.href) {
            try {
                const doc = new DOMParser().parseFromString((await http(directory).promise).responseText, "text/html");
                if (st.root === root) {
                    navCollect(doc, directory, true);
                    if (navTab === "toc") { navRender(); navShowCurrent(); }
                }
            } catch { if (st.root === root) setStatus("Directory unavailable · showing discovered chapters"); }
        }
    }

    function drawer(id, title) {
        const panel = el("aside");
        panel.id = id;
        panel.className = "cx-ui cx-drawer";
        panel.setAttribute("aria-label", title);
        const header = el("div");
        header.className = "cx-drawer-header";
        const heading = el("h2", title);
        header.append(heading);
        const close = iconButton(header, "close", nt("Close", "關閉"), () => panel.classList.remove("open"));
        close.classList.add("cx-drawer-close");
        panel.append(header);
        for (const type of ["wheel", "touchstart", "touchmove", "touchend"]) panel.addEventListener(type, e => e.stopPropagation(), { passive: true });
        return panel;
    }

    function installLibrary(root) {
        const panel = drawer("cnr-navigation", bookTitle());
        const tabs = el("div");
        tabs.className = "cnr-nav-tabs";
        tabs.setAttribute("role", "tablist");
        for (const [id, en, zh, name] of NAV_TABS) {
            const b = button(tabs, "", () => navOpen(id, true));
            b.dataset.tab = id;
            b.setAttribute("role", "tab");
            b.insertAdjacentHTML("beforeend", icon(name));
            b.append(el("span", nt(en, zh)));
        }
        const search = el("input");
        search.type = "search";
        search.oninput = () => { if (navTab === "search") navQueries.search = search.value; navRender(); };
        const meta = el("div");
        meta.className = "cnr-nav-meta";
        const tools = el("div");
        tools.className = "cx-chips cx-nav-tools";
        panel.append(tabs, search, meta, tools);
        textButton(panel, nt("Bookmark current passage", "新增當前書籤"), () => navToggleMark(), "primary").classList.add("cnr-nav-add");
        const list = el("div");
        list.className = "cnr-nav-list";
        panel.append(list);
        panel.addEventListener("keydown", e => {
            if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); panel.classList.remove("open"); }
        });
        root.append(panel);
    }

    function navInstall(root) {
        navCatalog = new Map();
        const here = new URL(location.href);
        // On a book's contents page the page itself identifies the book.
        const contentsPage = /ixdzs\.tw$/.test(here.hostname) && /^\/read\/\d+\/?$/.test(here.pathname);
        navBook = contentsPage ? here.origin + here.pathname.replace(/\/?$/, "/") : navBookKey(location.href);
        navDirectory = "";
        navDirectoryTried = false;
        navDirectoryLoaded = false;
        navPending = false;
        navQueries = {};
        navCollect(document, location.href, contentsPage);
        registerBook();
        learnBookName();
        installLibrary(root);
        downloadsInstall(root);
    }

    // The passage a bookmark action refers to: the narrated sentence while it is
    // on screen, otherwise the text being read.
    function markTarget() {
        const narrated = isNarrating() ? st.queue[st.index]?.element : null;
        if (narrated && sentenceOnScreen(narrated)) return narrated;
        return st.queue[isNarrating() ? ui.viewIndex : shownIndex()]?.element || readingAnchor();
    }

    function navAnchor(element) {
        const target = element || markTarget(), section = target?.closest(".cnr-chapter");
        if (!section) return null;
        const items = [...section.querySelectorAll(".cnr-sentence")];
        return { book: navBook, url: section.dataset.url, title: section.querySelector("h2")?.textContent || "", line: items.indexOf(target), quote: target.textContent.trim() };
    }

    function navToggleMark(element) {
        const chosen = element instanceof Element && element.classList.contains("cnr-sentence") ? element : null;
        if (!chosen && !isNarrating()) ui.viewIndex = visibleIndex();
        const a = navAnchor(chosen);
        if (!a || a.line < 0) return setStatus("No passage to bookmark");
        const variants = quoteVariants(a.quote);
        const marks = navMarks(), i = marks.findIndex(m => m.url === a.url && m.line === a.line && variants.includes(m.quote));
        if (i >= 0) marks.splice(i, 1);
        else marks.push({ ...a, id: newId(), created: Date.now() });
        if (navSave(marks)) {
            setStatus(i >= 0 ? "Bookmark removed" : "Bookmark added");
            navIndicators();
            syncChrome();
            if (st.root?.querySelector("#cnr-navigation.open")) navRender();
        }
    }

    function navIndicators() {
        if (!st.content) return;
        annotationRanges();
        st.content.querySelectorAll(".cnr-bookmarked").forEach(n => n.classList.remove("cnr-bookmarked"));
        const marks = navMarks(), family = bookSiblings();
        for (const section of st.content.querySelectorAll(".cnr-chapter")) {
            const items = [...section.querySelectorAll(".cnr-sentence")];
            for (const m of marks.filter(m => recordBelongsHere(m, section, family))) {
                findSentence(items, m.line, m.quote)?.classList.add("cnr-bookmarked");
            }
        }
        ui.marksVersion++;
    }

    async function navJump(url, mark = null, { play: shouldPlay = false } = {}) {
        if (navPending || st.loading) return setStatus("Please wait for chapter loading");
        const root = st.root;
        navPending = true;
        let arrived = false;
        try {
            let section = [...st.content.querySelectorAll(".cnr-chapter")].find(n => n.dataset.url === url);
            if (!section) {
                setStatus("Loading chapter…");
                const doc = new DOMParser().parseFromString((await http(url).promise).responseText, "text/html");
                if (!st.active || st.root !== root) return;
                const chapter = parseChapter(doc, url);
                navCollect(doc, url);
                cancelPlayback(); st.playing = false; st.paused = false; clearHighlight(); clearPages();
                st.content.replaceChildren(); st.chapters.clear(); st.count = 0; st.queue = []; st.index = 0; st.next = null;
                appendChapter(chapter, url);
                section = st.content.querySelector(".cnr-chapter");
                root.querySelector(".cx-load-error")?.remove();
                ui.progressReady = true;
            }
            cancelPlayback(); st.playing = false; st.paused = false; clearHighlight();
            const items = [...section.querySelectorAll(".cnr-sentence")];
            const target = mark
                ? findSentence(items, mark.line, mark.quote) || items[Math.min(mark.line, items.length - 1)]
                : items[0];
            if (target) {
                st.index = Math.max(0, st.queue.findIndex(q => q.element === target));
                ui.viewIndex = st.index;
                scrollToSentence(target, "instant");
                if (mark) flashSentence(target);
            }
            arrived = true;
            updatePlayButton(); updateSceneProgress(); navIndicators();
            root.querySelector("#cnr-navigation").classList.remove("open");
            setStatus(mark ? "Bookmark opened" : "Chapter opened");
        } catch (error) {
            setStatus("Navigation error: " + error.message);
        } finally {
            navPending = false;
        }
        if (arrived && shouldPlay && st.root === root) jumpTo(st.index);
    }

    function annotationRanges() {
        if (!st.content) return;
        ui.noteElements = new Set();
        const supported = window.CSS?.highlights && window.Highlight;
        const groups = annotationPalette.map(() => []);
        const saved = annotations(), family = bookSiblings();
        for (const section of st.content.querySelectorAll(".cnr-chapter")) {
            const text = section.textContent;
            for (const a of saved.filter(a => recordBelongsHere(a, section, family))) {
                // The quote may be stored in the other script than the one on screen.
                let start = -1, quote = a.quote, stop = -1;
                if (a.url !== section.dataset.url) {
                    // Made on another website: the same passage, found by its words.
                    const hit = looseFind(section, a.quote);
                    if (hit) { start = hit.start; stop = hit.end; quote = text.slice(start, stop); }
                } else for (const variant of quoteVariants(a.quote)) {
                    if (text.slice(a.start, a.start + variant.length) === variant) start = a.start;
                    else {
                        const first = text.indexOf(variant);
                        if (first < 0 || text.indexOf(variant, first + 1) >= 0) continue;
                        start = first;
                    }
                    quote = variant;
                    break;
                }
                if (start < 0) continue;
                if (stop < 0) stop = start + quote.length;
                const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
                let n, pos = 0, found = false;
                const range = document.createRange();
                while ((n = walker.nextNode())) {
                    const end = pos + n.length;
                    if (!found && start < end) {
                        range.setStart(n, start - pos);
                        found = true;
                        const element = n.parentElement.closest(".cnr-sentence");
                        if (element) ui.noteElements.add(element);
                    }
                    if (found && stop <= end) {
                        range.setEnd(n, stop - pos);
                        groups[annotationColour(a)].push(range);
                        break;
                    }
                    pos = end;
                }
            }
        }
        ui.marksVersion++;
        if (!supported) return;
        CSS.highlights.delete("cnr-annotation");
        groups.forEach((g, i) => CSS.highlights.set("cnr-annotation-" + i, new Highlight(...g)));
        st.root.style.setProperty("--cnr-annotation-color", `rgba(190,165,105,${annotationAlpha()})`);
        st.root.dataset.annotationStyle = cfg.annotationStyle;
        annotationPalette.forEach((_, i) => st.root.style.setProperty("--cnr-annotation-" + i, annotationInk(i)));
    }

    // Translates the fixed English strings inside the audio-sync controls.
    function localizeReader() {
        const originals = uiOriginal;
        for (const area of st.root?.querySelectorAll(".cnr-bili-ui") || []) {
            const walker = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
            let n;
            while ((n = walker.nextNode())) {
                if (n.parentElement?.closest("textarea,script,style")) continue;
                const prior = originals.get(n);
                const raw = prior && n.nodeValue === prior.last ? prior.raw : n.nodeValue;
                const translated = uiTranslate(raw);
                if (translated !== raw || prior) {
                    n.nodeValue = translated;
                    originals.set(n, { raw, last: translated });
                }
            }
        }
    }

    // =====================================
    // v3 additions to the playback and navigation engine
    // =====================================

    // Reuse the last audio so repeating or replaying a sentence is instant.
    async function obtainAudio(index, generation) {
        const item = st.queue[index];
        if (!item) return null;
        const key = [item.text, cfg.voice, cfg.ttsEngine].join("\n");
        if (st.lastAudio?.key === key) return st.lastAudio.blob;
        const blob = await obtainFreshAudio(index, generation);
        if (blob) st.lastAudio = { key, blob };
        return blob;
    }

    // Moves narration on after a sentence: honours repeat and the sleep timer.
    function advanceSegment() {
        stopBrowserSpeech();
        releaseAudio();

        const repeats = Number(cfg.repeatSentence);
        st.repeatDone = (st.repeatDone || 0) + 1;
        const again = repeats === 0 || st.repeatDone < repeats;
        if (!again) {
            st.repeatDone = 0;
            st.index++;
        }
        st.generation++;
        st.completed = false;
        st.advancing = false;

        if (!again && sleepStopsHere()) {
            st.playing = false;
            st.paused = false;
            st.index = Math.min(st.index, Math.max(0, st.queue.length - 1));
            highlightCurrent();
            updatePlayButton();
            offerAction(nt("Stopped at the end of the chapter", "已在章末停止"), nt("Keep listening", "繼續播放"), play);
            return;
        }

        playCurrent();
    }

    // =====================================
    // v3 chrome: the reading bar, its menus and the sentence scrubber
    // =====================================

    const ui = {
        refs: {},
        hideTimer: 0,
        syncTimer: 0,
        viewIndex: 0,
        viewTimer: 0,
        hover: -1,
        scrubbing: false,
        ribbonSignature: "",
        chapterCache: null,
        expandedFor: "",
        marksVersion: 0,
        noteElements: new Set(),
        popoverAnchor: null,
        exitArmed: 0,
        cleanups: []
    };

    // Listeners registered here are removed when the reader closes.
    function listen(target, type, handler, options) {
        target.addEventListener(type, handler, options);
        ui.cleanups.push(() => target.removeEventListener(type, handler, options));
    }

    // ---------- Messages ----------
    // There is one message at a time, at the top of the screen, clear of the bar.
    // Things the screen already shows (paused, chapter opened) are not announced.

    const ROUTINE_MESSAGES = /^(Paused( at \d+)?|Chapter opened|Bookmark opened|Loading chapter(\.\.\.|…))$/;
    let statusHideTimer = null;
    function showToast(message, kind, action, duration) {
        const status = st.status;
        if (!status || (!action && ROUTINE_MESSAGES.test(message))) return;
        clearTimeout(statusHideTimer);
        statusHideTimer = null;
        status.replaceChildren(el("span", uiTranslate(message)));
        status.dataset.kind = kind;
        if (action) {
            textButton(status, action.label, () => {
                status.style.visibility = "hidden";
                action.run();
            }, "toast-action");
        }
        // Messages with an action are shown even when status messages are off.
        const visible = cfg.showStatus || !!action;
        status.style.visibility = visible ? "visible" : "hidden";
        if (!visible) return;
        statusHideTimer = setTimeout(() => {
            if (st.status === status) status.style.visibility = "hidden";
            statusHideTimer = null;
        }, duration || (action ? 7000 : 2800));
    }

    function setStatus(message, kind = "event") {
        if (kind === "progress") return;
        showToast(message, kind);
    }

    function offerAction(message, label, run) {
        showToast(message, "event", { label, run });
    }

    // ---------- Position helpers ----------

    // Asking the browser where a sentence is makes it lay the whole chapter out again, and the bar asks
    // on every update. The answer only changes when something moves, so it is kept until the page scrolls,
    // resizes or a moment passes.
    let screenGen = 0;
    for (const type of ["scroll", "resize"]) window.addEventListener(type, () => { screenGen++; }, { capture: true, passive: true });
    const screenMemo = new WeakMap();
    function sentenceOnScreen(element) {
        if (!element?.isConnected) return false;
        if (cfg.navigation === "paginated") return measureOnScreen(element); // pages turn without a scroll event
        const now = performance.now(), known = screenMemo.get(element);
        if (known && known.gen === screenGen && now - known.at < 400) return known.seen;
        const seen = measureOnScreen(element);
        screenMemo.set(element, { gen: screenGen, at: now, seen });
        return seen;
    }
    function measureOnScreen(element) {
        if (!element?.isConnected || !st.content) return false;
        const paged = cfg.navigation === "paginated";
        if (paged && element.closest(".cnr-chapter")?.dataset.pageVisible !== "true") return false;
        const box = paged ? st.content.getBoundingClientRect()
            : { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
        return [...element.getClientRects()].some(r =>
            r.right > box.left + 2 && r.left < box.right - 2 && r.bottom > box.top + 2 && r.top < box.bottom - 2);
    }

    // Cheap "what is the reader looking at" lookup for the scrubber and progress.
    function visibleIndex() {
        if (!st.queue.length) return 0;
        if (cfg.navigation === "paginated") {
            const found = st.queue.findIndex(item => item.element === pageAnchor);
            if (found >= 0) return found;
        } else {
            const vertical = cfg.orientation === "vertical";
            const points = vertical
                ? [[0.65, 0.3], [0.55, 0.3], [0.75, 0.45], [0.45, 0.5], [0.85, 0.3]]
                : [[0.5, 0.35], [0.35, 0.38], [0.5, 0.45], [0.3, 0.28], [0.5, 0.55]];
            for (const [x, y] of points) {
                const hit = document.elementFromPoint(innerWidth * x, innerHeight * y)?.closest?.("#cnr-content .cnr-sentence");
                if (hit) {
                    const found = st.queue.findIndex(item => item.element === hit);
                    if (found >= 0) return found;
                }
            }
        }
        const anchor = st.queue.findIndex(item => item.element === readingAnchor());
        return anchor >= 0 ? anchor : clampNumber(ui.viewIndex, 0, st.queue.length - 1);
    }

    function isNarrating() {
        return st.playing || st.paused;
    }

    // The sentence the scrubber and sentence actions refer to. While stopped it
    // is where Play would start: the saved place if it is on screen, otherwise
    // the text being read.
    function shownIndex() {
        if (isNarrating() || sentenceOnScreen(st.queue[st.index]?.element)) return st.index;
        return clampNumber(ui.viewIndex, 0, Math.max(0, st.queue.length - 1));
    }

    function refreshView() {
        clearTimeout(ui.viewTimer);
        ui.viewTimer = setTimeout(() => {
            if (!st.active) return;
            ui.viewIndex = visibleIndex();
            syncChrome();
        }, 160);
    }

    // Move to a sentence. Playback state is kept unless "play" says otherwise.
    function seekTo(index, { play: shouldPlay = st.playing && !st.paused } = {}) {
        if (!st.queue.length) return;
        index = clampNumber(index, 0, st.queue.length - 1);
        ui.viewIndex = index;
        if (bsOn) { bsSeekSentence(index); return; }
        if (shouldPlay) { jumpTo(index); return; }
        cancelPlayback();
        st.playing = false;
        st.paused = false;
        st.index = index;
        clearHighlight();
        const target = st.queue[index].element;
        scrollToSentence(target, reducedMotion() ? "instant" : "smooth");
        flashSentence(target);
        updatePlayButton();
        syncChrome();
    }

    function flashSentence(target) {
        if (!target) return;
        target.classList.remove("cx-flash");
        void target.offsetWidth;
        target.classList.add("cx-flash");
        setTimeout(() => target.classList.remove("cx-flash"), 1800);
    }

    function returnToPlayback() {
        scrollToSentence(st.queue[st.index]?.element, reducedMotion() ? "instant" : "smooth");
    }

    // ---------- Chapters ----------

    function sortedCatalog() {
        return [...navCatalog].map(([url, title]) => ({ url, title }))
            .sort((a, b) => (navSequence(a.url) ?? navNumber(a.title)) - (navSequence(b.url) ?? navNumber(b.title))
                || a.url.localeCompare(b.url, undefined, { numeric: true }));
    }

    function currentSection() {
        const sections = [...(st.content?.querySelectorAll(".cnr-chapter") || [])];
        const playing = isNarrating() ? st.queue[st.index]?.element.closest(".cnr-chapter") : null;
        return playing || sections.find(s => s.dataset.url === getVisibleChapterUrl()) || sections[0] || null;
    }

    async function goChapter(delta) {
        if (!st.active) return;
        if (navPending || st.loading) return setStatus("Please wait for chapter loading");
        const root = st.root;
        const sections = () => [...st.content.querySelectorAll(".cnr-chapter")];
        const section = currentSection();
        if (!section) return;
        const position = sections().indexOf(section);
        const resume = st.playing && !st.paused;
        let target = sections()[position + delta];
        if (!target && delta > 0 && st.next) {
            await loadChapter(st.next);
            if (st.root !== root) return;
            target = sections()[position + 1];
        }
        if (!target) {
            const catalog = sortedCatalog();
            const at = catalog.findIndex(c => c.url === section.dataset.url);
            const url = (delta < 0 ? section.dataset.prev : "") || (at >= 0 ? catalog[at + delta]?.url : null);
            if (url) return navJump(url, null, { play: resume });
            return setStatus(delta > 0 ? nt("This is the latest chapter", "已是最新一章") : nt("This is the first chapter found", "已是第一章"));
        }
        const first = target.querySelector(".cnr-sentence");
        const index = st.queue.findIndex(item => item.element === first);
        if (index < 0) return;
        seekTo(index, { play: resume });
        if (!resume && cfg.navigation !== "paginated" && cfg.orientation !== "vertical") {
            target.scrollIntoView({ block: "start", behavior: reducedMotion() ? "instant" : "smooth" });
        }
    }

    // ---------- Showing and hiding the controls ----------

    function layerOpen() {
        return !!st.root?.querySelector(
            "#cnr-typography-panel.open,#cnr-navigation.open,#cnr-bili-panel,.cx-popover,#cx-command,#cx-help");
    }

    function chromeBusy() {
        const layer = ui.refs.layer;
        if (!layer) return false;
        const hovering = matchMedia("(hover: hover)").matches &&
            ui.refs.dock.matches(":hover");
        const focused = layer.contains(document.activeElement) && document.activeElement.matches(":focus-visible");
        return hovering || focused || ui.scrubbing || layerOpen();
    }

    function showChrome(duration) {
        const { layer } = ui.refs;
        if (!layer || !st.root) return;
        layer.classList.remove("hidden");
        st.root.dataset.chrome = "on";
        clearTimeout(ui.hideTimer);
        if (!cfg.pinControls) {
            ui.hideTimer = setTimeout(() => hideChrome(false), duration || CONTROLS_DELAY);
        }
        syncChrome();
    }

    function hideChrome(force = true) {
        const { layer } = ui.refs;
        if (!layer || !st.root) return;
        clearTimeout(ui.hideTimer);
        if (!force && (cfg.pinControls || chromeBusy())) {
            ui.hideTimer = setTimeout(() => hideChrome(false), 1500);
            return;
        }
        closePopover();
        if (layer.contains(document.activeElement)) document.activeElement.blur();
        layer.classList.add("hidden");
        st.root.dataset.chrome = "off";
        syncChrome();
    }

    function toggleChrome() {
        if (st.root?.dataset.chrome === "on") hideChrome(true);
        else showChrome();
    }

    // ---------- Popovers ----------

    function closePopover() {
        st.root?.querySelectorAll(".cx-popover").forEach(n => n.remove());
        ui.popoverAnchor?.setAttribute("aria-expanded", "false");
        ui.popoverAnchor = null;
    }

    function openPopover(anchor, label, build, id) {
        const same = ui.popoverAnchor === anchor;
        closePopover();
        if (same) return;
        const popover = el("div");
        popover.className = "cx-ui cx-popover";
        if (id) popover.id = id;
        popover.setAttribute("role", "dialog");
        popover.setAttribute("aria-label", label);
        const body = el("div");
        body.className = "cx-popover-body";
        const heading = el("h3", label);
        popover.append(heading, body);
        st.root.append(popover);
        build(body);
        if (id === "cx-listen") tuckScrollbar(body, popover);
        ui.popoverAnchor = anchor;
        anchor.setAttribute("aria-expanded", "true");
        for (const type of ["wheel", "touchstart", "touchmove", "touchend"]) {
            popover.addEventListener(type, e => e.stopPropagation(), { passive: true });
        }
        placePopover(popover, anchor);
    }

    function placePopover(popover, anchor) {
        const r = anchor.getBoundingClientRect();
        const width = popover.offsetWidth, height = popover.offsetHeight;
        const above = r.top - height - 10;
        const top = r.top > innerHeight / 2 ? above : r.bottom + 10;
        popover.style.left = clampNumber(r.left + r.width / 2 - width / 2, 8, Math.max(8, innerWidth - width - 8)) + "px";
        popover.style.top = clampNumber(top, 8, Math.max(8, innerHeight - height - 8)) + "px";
    }

    function menuItem(parent, label, callback, options = {}) {
        const b = button(parent, "", () => {
            if (!options.keepOpen) closePopover();
            callback();
        });
        b.className = "cx-menu-item";
        if (options.icon) b.insertAdjacentHTML("beforeend", icon(options.icon));
        const text = el("span", label);
        if (options.detail) text.append(el("small", options.detail));
        b.append(text);
        if (options.selected !== undefined) b.setAttribute("aria-pressed", String(!!options.selected));
        return b;
    }

    // ---------- Player menus ----------

    function setSpeed(value) {
        cfg.speed = clampNumber(Math.round(Number(value) * 20) / 20, SPEED_MIN, SPEED_MAX);
        st.audio.playbackRate = cfg.speed;
        save();
        syncSettingsControls();
        syncChrome();
    }

    function speedMenu(anchor) {
        openPopover(anchor, nt("Narration speed", "朗讀速度"), body => {
            const stepper = el("div");
            stepper.className = "cx-stepper";
            body.append(stepper);
            iconButton(stepper, "minus", nt("Slower", "減速"), () => setSpeed(Number(cfg.speed) - 0.05));
            const value = el("output");
            stepper.append(value);
            iconButton(stepper, "plus", nt("Faster", "加速"), () => setSpeed(Number(cfg.speed) + 0.05));
            bind(value, () => { value.textContent = formatSpeed(); });
            const presets = el("div");
            presets.className = "cx-chips";
            body.append(presets);
            for (const speed of [0.7, 0.85, 1, 1.15, 1.3, 1.5, 1.75, 2, 2.5, 3]) {
                const b = textButton(presets, speed + "×", () => setSpeed(speed), "chip");
                bind(b, () => b.setAttribute("aria-pressed", String(Number(cfg.speed) === speed)));
            }
            if (cfg.ttsEngine === "browser") body.append(noteLine(nt("Applies from the next sentence.", "從下一句起生效。")));
        });
    }

    function formatSpeed() {
        const speed = Number(cfg.speed) || 1;
        return (Number.isInteger(speed * 10) ? speed.toFixed(1) : speed.toFixed(2)) + "×";
    }

    function noteLine(text) {
        const note = el("p", text);
        note.className = "cx-note";
        return note;
    }

    function autoScrollMenu(anchor) {
        openPopover(anchor, nt("Hands-free reading", "自動閱讀"), body => {
            const start = textButton(body, "", () => toggleAutoScroll(), "primary");
            bind(start, () => {
                start.textContent = auto.on ? nt("Stop", "停止")
                    : cfg.navigation === "paginated" ? nt("Start turning pages", "開始自動翻頁") : nt("Start scrolling", "開始自動捲動");
            });
            sliderControl(body, nt("Scroll speed", "捲動速度"), "autoScrollSpeed", 5, 200, 5, "px/s",
                { when: () => cfg.navigation !== "paginated" });
            sliderControl(body, nt("Time per page", "每頁時間"), "autoPageSeconds", 5, 120, 1, "s",
                { when: () => cfg.navigation === "paginated" });
            body.append(noteLine(nt("Scrolling or touching the page pauses it briefly.", "手動捲動或觸碰頁面會暫停片刻。")));
        });
    }

    function sleepMenu(anchor) {
        openPopover(anchor, nt("Sleep timer", "睡眠定時"), body => sleepChips(body));
    }

    // Where the narration comes from. The same switch appears in the listening
    // menu, the sync panel and settings, and never changes shape.
    function sourceSwitch(parent) {
        const row = settingRow(parent, nt("Playback source", "播放來源"), {}, "cx-stack cx-source");
        const group = el("div");
        group.className = "cx-seg";
        group.setAttribute("role", "group");
        group.setAttribute("aria-label", nt("Playback source", "播放來源"));
        for (const [active, label, name] of [[false, nt("Text-to-speech", "語音朗讀"), "headphones"], [true, "Bilibili", "tv"]]) {
            const b = button(group, "", () => { if (bsOn !== active) bsToggle(); });
            b.insertAdjacentHTML("beforeend", icon(name));
            b.append(el("span", label));
            bind(b, () => b.setAttribute("aria-pressed", String(bsOn === active)));
        }
        row.append(group);
        return row;
    }

    function sleepChips(parent) {
        const row = settingRow(parent, nt("Sleep timer", "睡眠定時"), {}, "cx-stack");
        const chips = el("div");
        chips.className = "cx-chips cx-sleep";
        row.append(chips);
        for (const choice of [0, 5, 15, 30, 45, 60, 90, "chapter"]) {
            const label = choice === 0 ? nt("Off", "關閉") : choice === "chapter" ? nt("End of chapter", "本章結束") : nt(`${choice} min`, `${choice} 分`);
            const b = textButton(chips, label, () => { choice === 0 ? cancelSleep() : startSleep(choice); syncSettingsControls(); }, "chip");
            bind(b, () => b.setAttribute("aria-pressed", String(
                choice === 0 ? !st.sleep : choice === "chapter" ? !!st.sleep?.chapter : st.sleep?.minutes === choice)));
        }
    }

    function restartVoice() {
        applySettings();
        changeVoice();
    }

    // Everything about listening, behind one button.
    function listenMenu(anchor) {
        openPopover(anchor, nt("Listening", "聆聽"), body => {
            sourceSwitch(body);
            const tts = () => !bsOn;
            bsStatusCard(body, true);
            selectControl(body, nt("Voice", "語音"), "voice", VOICES.map(v => [v[0], `${v[1]} (${nt(v[3], v[2])})`]), { when: tts, apply: false, then: restartVoice });
            selectControl(body, nt("Engine", "引擎"), "ttsEngine", ENGINES.map(e => [e[0], nt(e[1], e[2])]), { when: tts, apply: false, then: restartVoice });
            sliderControl(body, nt("Volume", "音量"), "volume", 0, 100, 5, "%", { when: tts, then: () => { cfg.muted = false; applySettings(); } });
            segmentControl(body, nt("Repeat each sentence", "重複每一句"), "repeatSentence",
                [[1, nt("Off", "關閉")], [2, "2×"], [3, "3×"], [0, "∞"]], { when: tts, apply: false, then: () => { st.repeatDone = 0; syncChrome(); } });
            sleepChips(body);
            actionBar(body, [
                [nt("Replay sentence", "重播本句"), () => replaySentence()],
                [nt("Sentence panel", "句子面板"), () => { closePopover(); toggleExpanded(); }]
            ]);
        }, "cx-listen");
    }

    function themeCards(parent) {
        const cards = el("div");
        cards.className = "cx-themes";
        parent.append(cards);
        for (const [key, palette] of Object.entries(themePalettes)) {
            const b = button(cards, "", () => applyTheme(key));
            b.className = "cx-theme";
            const sample = el("span", "天地");
            sample.className = "cx-theme-sample";
            sample.style.cssText = `background:${palette[0]};color:${palette[1]};--swatch:${palette[2]}`;
            b.append(sample, el("span", themeName(key)));
            bind(b, () => {
                const active = cfg.themePreset === key;
                b.setAttribute("aria-pressed", String(active));
            });
        }
        return cards;
    }

    function applyTheme(key) {
        themeKeys.forEach((k, i) => cfg[k] = themePalettes[key][i]);
        cfg.lastThemePreset = key;
        applySettings();
    }

    // The most used adjustments, reachable without opening full settings.
    function displayMenu(anchor) {
        openPopover(anchor, nt("Display", "顯示"), body => {
            themeCards(body);
            sliderControl(body, nt("Text size", "字體大小"), "size", 14, 56, 1, "px");
            sliderControl(body, nt("Line spacing", "行距"), "line", 1.2, 3, 0.1, "", { when: () => cfg.orientation !== "vertical" });
            sliderControl(body, nt("Column spacing", "欄距"), "verticalSpacing", 1.1, 3, 0.1, "×", { when: () => cfg.orientation === "vertical" });
            sliderControl(body, nt("Text width", "版面寬度"), "width", 450, 1800, 50, "px", { when: () => cfg.orientation !== "vertical" });
            selectControl(body, nt("Font", "字體"), "font", fontChoices());
            segmentControl(body, nt("Direction", "方向"), "orientation",
                [["horizontal", nt("Horizontal", "橫向")], ["vertical", nt("Vertical", "直向")]]);
            segmentControl(body, nt("Movement", "瀏覽方式"), "navigation",
                [["continuous", nt("Scroll", "捲動")], ["paginated", nt("Pages", "分頁")]]);
            segmentControl(body, nt("Script", "字形"), "scriptConvert", scriptChoices(),
                { apply: false, then: refreshScript });
            segmentControl(body, nt("Panels", "面板"), "panelStyle", panelChoices());
            textButton(body, nt("All settings", "全部設定"), () => openSettings("appearance"), "wide");
        }, "cx-display");
    }

    function panelChoices() {
        return [["glass", nt("Translucent", "半透明")], ["solid", nt("Solid", "不透明")]];
    }

    function scriptChoices() {
        return [["off", nt("Original", "原文")], ["simplified", "简体"], ["traditional", "繁體"]];
    }

    function refreshScript() {
        if (cfg.scriptConvert !== "off" && !converterFor(cfg.scriptConvert)) {
            setStatus(nt("Script conversion needs the OpenCC library, which did not load", "字形轉換需要 OpenCC，但未能載入"));
        }
        applyContentFilters();
        ui.ribbonSignature = "";
    }

    function toggleFullscreen() {
        const promise = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
        promise?.catch(() => setStatus("Fullscreen unavailable"));
    }

    function overflowMenu(anchor) {
        openPopover(anchor, nt("More", "更多"), body => {
            // Buttons that fit on the bar are not repeated here.
            const narrow = matchMedia("(max-width: 900px)").matches;
            const items = [
                narrow && [nt("Search in text", "搜尋內文"), "search", () => navOpen("search", true)],
                [nt("Bookmarks", "書籤"), "bookmarks", () => navOpen("marks", true)],
                [nt("Notes and highlights", "批註與標記"), "note", () => navOpen("annotations", true)],
                [nt("Downloads", "下載"), "download", () => downloadsOpen(window.__cnrApp ? "audio" : "text")],
                [nt("Sentence panel", "句子面板"), "expand", toggleExpanded],
                [nt("Hands-free reading", "自動閱讀"), "scroll", () => autoScrollMenu(anchor)],
                narrow && [nt("Settings", "設定"), "settings", () => openSettings()],
                [nt("Fullscreen", "全螢幕"), "fullscreen", toggleFullscreen],
                [nt("Find an action", "尋找功能"), "command", openCommands],
                [nt("Shortcuts and gestures", "快捷鍵與手勢"), "help", openHelp],
                narrow && [nt("Close reader", "關閉閱讀器"), "close", closeReader]
            ];
            for (const [label, name, run] of items.filter(Boolean)) menuItem(body, label, run, { icon: name });
        });
    }

    // ---------- Building the chrome ----------

    function openSettings(page) {
        const panel = st.root?.querySelector("#cnr-typography-panel");
        if (!panel) return;
        closeLayers("settings");
        panel.classList.add("open");
        if (page) panel._showPage?.(page);
        syncSettingsControls();
        showChrome();
        panel.querySelector(".cx-drawer-close")?.focus({ preventScroll: true });
    }

    function toggleSettings() {
        const panel = st.root?.querySelector("#cnr-typography-panel");
        if (panel?.classList.contains("open")) panel.classList.remove("open");
        else openSettings();
    }

    function closeLayers(except) {
        closePopover();
        dictionary.dismiss();
        const root = st.root;
        if (!root) return;
        root.querySelector("#cx-command")?.remove();
        root.querySelector("#cx-help")?.remove();
        if (except !== "bili") root.querySelector("#cnr-bili-panel")?.remove();
        if (except !== "nav") root.querySelector("#cnr-navigation")?.classList.remove("open");
        if (except !== "downloads") root.querySelector("#cnr-downloads")?.classList.remove("open");
        if (except !== "settings") root.querySelector("#cnr-typography-panel")?.classList.remove("open");
    }

    function installChrome(root) {
        const layer = el("div");
        layer.id = "cnr-controls-layer";
        layer.className = "cx-ui";

        const dock = el("div");
        dock.id = "cnr-player-dock";
        const player = el("div");
        player.id = "cnr-player";
        player.className = "cx-surface";
        player.setAttribute("role", "region");
        player.setAttribute("aria-label", nt("Reading controls", "閱讀控制列"));

        const expanded = el("div");
        expanded.className = "cx-expanded";

        const ribbonBox = el("div");
        ribbonBox.className = "cx-ribbon-box";
        const ribbon = el("canvas");
        ribbon.id = "cx-ribbon";
        ribbon.tabIndex = 0;
        ribbon.dataset.cxKeys = "";
        ribbon.setAttribute("role", "slider");
        ribbon.setAttribute("aria-label", nt("Position in chapter, by sentence", "章節內句子位置"));
        const tip = el("div");
        tip.id = "cx-ribbon-tip";
        tip.hidden = true;
        ribbonBox.append(ribbon, tip);

        const bar = el("div");
        bar.className = "cx-bar";

        // Where you are.
        const info = el("div");
        info.className = "cx-info";
        const contents = iconButton(info, "list", nt("Contents", "目錄"), () => navOpen("toc"));
        contents.dataset.navLabel = "toc";
        const place = el("div");
        place.className = "cx-place";
        const title = button(place, "", () => navOpen("toc"));
        title.id = "cnr-floating-title";
        title.title = nt("Open contents", "開啟目錄");
        const sub = button(place, "", () => bsOn ? bsPanel(true) : navOpen("toc"));
        sub.className = "cx-subline";
        const dot = el("i");
        const position = el("span");
        position.id = "cnr-player-progress";
        const eta = el("span");
        eta.className = "cnr-player-eta";
        sub.append(dot, position, eta);
        info.append(place);
        const back = iconButton(info, "locate", nt("Back to narration", "回到朗讀位置"), returnToPlayback, "return");

        // Narration.
        const transport = el("div");
        transport.className = "cx-cluster cx-transport";
        const speed = textButton(transport, "", () => speedMenu(speed), "chip");
        speed.classList.add("cx-speed");
        const speedText = el("span");
        speed.append(speedText);
        speed.title = nt("Narration speed", "朗讀速度");
        speed.setAttribute("aria-label", speed.title);
        speed.setAttribute("aria-haspopup", "dialog");
        iconButton(transport, "doublePrev", nt("Previous chapter", "上一章"), () => goChapter(-1), "chapter-step");
        iconButton(transport, "prev", nt("Previous sentence", "上一句"), previousSentence);
        const toggle = iconButton(transport, "play", nt("Play", "播放"), play, "play");
        toggle.id = "cnr-play";
        iconButton(transport, "next", nt("Next sentence", "下一句"), nextSentence);
        iconButton(transport, "doubleNext", nt("Next chapter", "下一章"), () => goChapter(1), "chapter-step");
        const listening = iconButton(transport, "headphones", nt("Listening options", "聆聽選項"), () => listenMenu(listening));
        listening.setAttribute("aria-haspopup", "dialog");
        const badge = el("span");
        badge.className = "cx-badge";
        listening.append(badge);

        // Tools for the page.
        const tools = el("div");
        tools.className = "cx-cluster cx-cluster-end cx-tools";
        iconButton(tools, "search", nt("Search in text", "搜尋內文"), () => navOpen("search"), "wide-only");
        const mark = iconButton(tools, "bookmark", nt("Bookmark this passage", "加入書籤"), navToggleMark);
        const display = iconButton(tools, "type", nt("Display", "顯示"), () => displayMenu(display));
        iconButton(tools, "settings", nt("Settings", "設定"), toggleSettings, "wide-only");
        const more = iconButton(tools, "more", nt("More", "更多"), () => overflowMenu(more));
        iconButton(tools, "close", nt("Close reader", "關閉閱讀器"), closeReader, "wide-only");

        bar.append(info, transport, tools);
        player.append(expanded, ribbonBox, bar);
        dock.append(player);
        layer.append(dock);

        // What stays when the bar is hidden: play, and the way back to the voice.
        const mini = iconButton(root, "play", nt("Play or pause", "播放或暫停"), () => auto.on ? toggleAutoScroll() : play(), "floating");
        mini.id = "cx-mini";
        mini.classList.add("cx-ui");
        const miniBack = iconButton(root, "locate", nt("Back to narration", "回到朗讀位置"), returnToPlayback, "floating");
        miniBack.id = "cx-mini-back";
        miniBack.classList.add("cx-ui");
        const comfort = el("div");
        comfort.id = "cx-comfort";
        comfort.append(el("i"), el("b"));
        // Chapter progress while the bar is away; the ribbon shows it otherwise.
        const meter = el("div");
        meter.id = "cnr-chapter-meter";
        meter.setAttribute("aria-hidden", "true");
        meter.append(el("i"));
        root.append(comfort, meter, layer);

        Object.assign(ui.refs, {
            layer, dock, player, expanded, ribbon, tip, title, sub, position, eta, toggle, mini, miniBack, back, mark,
            speed, speedText, display, listening, badge
        });
        ui.ribbonSignature = "";
        ui.expandedFor = "";
        installRibbon(ribbon, tip);

        if ("ResizeObserver" in window) {
            const observer = new ResizeObserver(() => {
                root.style.setProperty("--cx-player-h", player.offsetHeight + "px");
                ui.ribbonSignature = "";
                drawRibbon();
                if (cfg.pinControls && cfg.navigation === "paginated") refreshPages();
            });
            observer.observe(player);
            ui.cleanups.push(() => observer.disconnect());
        }
    }

    function replaySentence() {
        if (bsOn) return bsSeekSentence(st.index);
        jumpTo(isNarrating() ? st.index : shownIndex());
    }

    function toggleExpanded() {
        cfg.playerExpanded = !cfg.playerExpanded;
        save();
        ui.expandedFor = "";
        syncChrome();
        showChrome();
    }

    // The sentence panel: current line, pinyin, quick actions and what comes next.
    function renderExpanded() {
        const { expanded } = ui.refs;
        const index = shownIndex(), item = st.queue[index];
        const signature = [cfg.playerExpanded, index, item?.text, cfg.showPinyinLine, cfg.uiLanguage].join("|");
        if (signature === ui.expandedFor) return;
        ui.expandedFor = signature;
        expanded.hidden = !cfg.playerExpanded;
        expanded.replaceChildren();
        if (!cfg.playerExpanded || !item) return;
        const sentence = el("p", item.text);
        sentence.className = "cx-now";
        expanded.append(sentence);
        if (cfg.showPinyinLine) {
            let reading = "";
            try { reading = pinyinPro.pinyin(item.text); } catch {}
            const line = el("p", reading || nt("Pinyin library did not load", "拼音庫未能載入"));
            line.className = "cx-pinyin";
            expanded.append(line);
        }
        const actions = el("div");
        actions.className = "cx-chips";
        textButton(actions, nt("Pinyin", "拼音"), () => {
            cfg.showPinyinLine = !cfg.showPinyinLine;
            save();
            syncChrome();
        }, "chip").setAttribute("aria-pressed", String(!!cfg.showPinyinLine));
        const at = () => {
            const r = ui.refs.player.getBoundingClientRect();
            return [r.left + 16, Math.max(8, r.top - 360)];
        };
        if (cfg.dictionaryEnabled) textButton(actions, nt("Translate", "翻譯"), () => dictionary.translate(item.text, ...at()), "chip");
        textButton(actions, nt("Bookmark", "加入書籤"), () => navToggleMark(item.element), "chip");
        textButton(actions, nt("Add note", "新增批註"), () => annotateSentence(item.element), "chip");
        textButton(actions, nt("Copy", "複製"), () => copyText(item.text), "chip");
        textButton(actions, nt("Show in text", "在內文顯示"), () => {
            scrollToSentence(item.element);
            flashSentence(item.element);
        }, "chip");
        expanded.append(actions);
        const queue = el("ol");
        queue.className = "cx-queue";
        queue.setAttribute("aria-label", nt("Up next", "接下來"));
        for (let i = index + 1; i < Math.min(index + 4, st.queue.length); i++) {
            const row = el("li");
            button(row, st.queue[i].text, () => seekTo(i));
            queue.append(row);
        }
        expanded.append(queue);
    }

    function copyText(text) {
        navigator.clipboard.writeText(text)
            .then(() => setStatus(nt("Copied", "已複製")))
            .catch(() => setStatus(nt("Could not copy", "無法複製")));
    }

    // ---------- Sentence scrubber ----------
    // One bar per sentence, as wide as the sentence is long. Dialogue stands
    // taller, bookmarks and notes are pinned above their sentence.

    function chapterRange(index) {
        const element = st.queue[index]?.element;
        const section = element?.closest(".cnr-chapter");
        if (!section) return null;
        const cache = ui.chapterCache;
        if (cache && cache.section === section && cache.queue === st.queue) return cache;
        let start = index, end = index;
        while (start > 0 && st.queue[start - 1].element.closest(".cnr-chapter") === section) start--;
        while (end < st.queue.length - 1 && st.queue[end + 1].element.closest(".cnr-chapter") === section) end++;
        const offsets = [0];
        for (let i = start; i <= end; i++) offsets.push(offsets.at(-1) + Math.max(3, st.queue[i].text.length));
        return ui.chapterCache = { section, queue: st.queue, start, end, offsets };
    }

    function ribbonIndexAt(clientX) {
        const range = chapterRange(shownIndex());
        if (!range) return -1;
        const box = ui.refs.ribbon.getBoundingClientRect();
        let f = clampNumber((clientX - box.left) / Math.max(1, box.width), 0, 0.9999);
        if (cfg.orientation === "vertical") f = 0.9999 - f; // vertical text runs right to left
        const target = f * range.offsets.at(-1);
        let i = 0;
        while (i < range.offsets.length - 2 && range.offsets[i + 1] <= target) i++;
        return range.start + i;
    }

    function drawRibbon() {
        const canvas = ui.refs.ribbon;
        if (!canvas?.isConnected || st.root.dataset.chrome === "off") return;
        // The observer keeps the size, so asking for it does not force the page to lay out again.
        if (ui.ribbonWatched !== canvas) {
            ui.ribbonWatched = canvas;
            ui.ribbonSize = [canvas.clientWidth, canvas.clientHeight];
            new ResizeObserver(() => { ui.ribbonSize = [canvas.clientWidth, canvas.clientHeight]; }).observe(canvas);
        }
        const [width, height] = ui.ribbonSize;
        if (!width || !height) return;
        const index = shownIndex(), range = chapterRange(index);
        const signature = [range?.start, range?.end, index, ui.hover, width, height, cfg.background, cfg.foreground,
            cfg.cursorHighlightColor, cfg.orientation, ui.marksVersion, st.queue[index]?.text].join("|");
        if (signature === ui.ribbonSignature) return;
        ui.ribbonSignature = signature;
        const scale = Math.min(devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.scale(scale, scale);
        if (!range) return;
        const accent = st.root.style.getPropertyValue("--cx-accent") || "#6496ff";
        const ink = cfg.foreground;
        const total = range.offsets.at(-1);
        const mirrored = cfg.orientation === "vertical";
        const dense = width / (range.end - range.start + 1) < 3.5;
        for (let i = range.start; i <= range.end; i++) {
            const item = st.queue[i], k = i - range.start;
            let x = range.offsets[k] / total * width;
            let w = (range.offsets[k + 1] - range.offsets[k]) / total * width;
            if (mirrored) x = width - x - w;
            if (!dense) { x += 0.75; w -= 1.5; }
            const dialogue = /^[\s]*[「『“‘"]/.test(item.text);
            const current = i === index, hovered = i === ui.hover;
            const barHeight = Math.round(height * (current ? 1 : hovered ? 0.9 : dialogue ? 0.7 : 0.42));
            ctx.globalAlpha = current || hovered ? 1 : i < index ? 0.62 : 0.24;
            ctx.fillStyle = current ? accent : ink;
            ctx.fillRect(x, height - barHeight, Math.max(current ? 2.5 : 0.6, w), barHeight);
            ctx.globalAlpha = 1;
            const bookmarked = item.element.classList.contains("cnr-bookmarked");
            const noted = ui.noteElements.has(item.element);
            if (bookmarked) {
                ctx.fillStyle = accent;
                ctx.beginPath();
                const middle = x + w / 2;
                ctx.moveTo(middle - 3.5, 0); ctx.lineTo(middle + 3.5, 0); ctx.lineTo(middle, 5.5); ctx.fill();
            }
            if (noted) {
                ctx.fillStyle = annotationPalette[0];
                ctx.beginPath(); ctx.arc(x + w / 2, bookmarked ? 8.5 : 3, 2.2, 0, Math.PI * 2); ctx.fill();
            }
        }
        canvas.setAttribute("aria-valuemin", "1");
        canvas.setAttribute("aria-valuemax", String(range.end - range.start + 1));
        canvas.setAttribute("aria-valuenow", String(index - range.start + 1));
        canvas.setAttribute("aria-valuetext", st.queue[index]?.text || "");
    }

    function installRibbon(canvas, tip) {
        const preview = clientX => {
            const index = ribbonIndexAt(clientX);
            const range = chapterRange(shownIndex());
            if (index < 0 || !range) return;
            ui.hover = index;
            tip.hidden = false;
            tip.replaceChildren(el("small", `${index - range.start + 1} / ${range.end - range.start + 1}`), el("span", st.queue[index].text));
            const box = canvas.getBoundingClientRect(), half = tip.offsetWidth / 2;
            tip.style.left = clampNumber(clientX - box.left, half - 40, box.width - half + 40) + "px";
            drawRibbon();
        };
        const clear = () => { ui.hover = -1; tip.hidden = true; drawRibbon(); };
        canvas.addEventListener("pointerdown", event => {
            event.preventDefault();
            ui.scrubbing = true;
            canvas.setPointerCapture(event.pointerId);
            preview(event.clientX);
        });
        canvas.addEventListener("pointermove", event => {
            if (ui.scrubbing || event.pointerType === "mouse") preview(event.clientX);
        });
        canvas.addEventListener("pointerup", event => {
            if (!ui.scrubbing) return;
            ui.scrubbing = false;
            const index = ribbonIndexAt(event.clientX);
            clear();
            if (index >= 0) seekTo(index);
        });
        canvas.addEventListener("pointercancel", () => { ui.scrubbing = false; clear(); });
        canvas.addEventListener("pointerleave", () => { if (!ui.scrubbing) clear(); });
        canvas.addEventListener("keydown", event => {
            const range = chapterRange(shownIndex());
            if (!range) return;
            const back = cfg.orientation === "vertical" ? "ArrowRight" : "ArrowLeft";
            const forward = cfg.orientation === "vertical" ? "ArrowLeft" : "ArrowRight";
            const targets = {
                [back]: shownIndex() - 1, [forward]: shownIndex() + 1,
                PageUp: shownIndex() - 10, PageDown: shownIndex() + 10,
                Home: range.start, End: range.end
            };
            if (!(event.key in targets)) return;
            event.preventDefault();
            event.stopPropagation();
            seekTo(targets[event.key]);
        });
    }

    // ---------- Keeping the chrome current ----------

    function updatePlayButton() {
        const playing = st.playing && !st.paused;
        const toggle = document.getElementById("cnr-play");
        if (toggle) {
            setIcon(toggle, playing ? "pause" : "play");
            toggle.title = playing ? nt("Pause", "暫停") : nt("Play", "播放");
            toggle.setAttribute("aria-label", toggle.title);
        }
        if (playing && auto.on) stopAutoScroll();
        if (playing) stopSnippet();
        syncChrome();
        syncMediaSession();
        syncWakeLock();
    }

    function syncChrome() {
        const refs = ui.refs;
        if (!st.active || !refs.player?.isConnected) return;
        const playing = st.playing && !st.paused;
        setIcon(refs.toggle, playing ? "pause" : "play");
        setIcon(refs.mini, playing || auto.on ? "pause" : "play");
        const hidden = st.root.dataset.chrome === "off";
        const index = shownIndex(), range = chapterRange(index);
        const current = st.queue[index]?.element;
        const away = isNarrating() && !!current && !sentenceOnScreen(current);
        refs.back.classList.toggle("cx-away", away);
        refs.back.disabled = !away;
        refs.mini.hidden = !(hidden && (isNarrating() || auto.on) && !layerOpen());
        refs.miniBack.hidden = !(hidden && away && !layerOpen());

        if (!st.queue.length) refs.title.textContent = nt("Loading chapter…", "章節載入中…");
        refs.position.textContent = range ? `${index - range.start + 1} / ${range.end - range.start + 1}` : "";
        bsRefreshSource();
        const sync = bsOn ? bsStatus() : null;
        if (sync) {
            refs.sub.dataset.tone = sync.tone;
            refs.position.textContent = sync.short;
            refs.eta.textContent = "";
            refs.sub.title = nt("Open Bilibili sync", "開啟 Bilibili 同步");
        } else {
            delete refs.sub.dataset.tone;
            refs.eta.textContent = range ? chapterETA() : "";
            refs.sub.title = nt("Open contents", "開啟目錄");
        }
        if (ui.lastSource !== bsOn) {
            ui.lastSource = bsOn;
            syncSettingsControls();
        }

        refs.speedText.textContent = formatSpeed();
        // Kept in place while the video sets the pace, so the bar does not shift.
        refs.speed.style.visibility = bsOn ? "hidden" : "";

        const repeats = Number(cfg.repeatSentence);
        const note = st.sleep ? sleepLabel() : bsOn || repeats === 1 ? "" : repeats === 0 ? "∞" : repeats + "×";
        refs.badge.textContent = note;
        refs.listening.classList.toggle("cx-on", !!note || bsOn);
        setIcon(refs.listening, bsOn ? "tv" : effectiveVolume() ? "headphones" : "muted");

        const marked = !!markTarget()?.classList.contains("cnr-bookmarked");
        setIcon(refs.mark, marked ? "bookmarkOn" : "bookmark");
        refs.mark.title = marked ? nt("Remove bookmark", "移除書籤") : nt("Bookmark this passage", "加入書籤");
        refs.mark.setAttribute("aria-label", refs.mark.title);

        if (!hidden) {
            renderExpanded();
            drawRibbon();
        }
    }

    function startChromeSync() {
        let sampledGeneration = -1;
        ui.syncTimer = setInterval(() => {
            if (!st.active) return;
            if (st.audioReady && st.queue[st.index] && Number.isFinite(st.audio.duration) && st.audio.duration > 0 && sampledGeneration !== st.generation) {
                sampledGeneration = st.generation;
                const key = etaKey(), old = etaSamples.get(key) || { chars: 0, seconds: 0 };
                etaSamples.set(key, { chars: old.chars * 0.95 + etaChars(st.queue[st.index].text), seconds: old.seconds * 0.95 + st.audio.duration });
            }
            tickSleep();
            syncChrome();
        }, 300);
    }

    // ---------- Pointer behaviour on the page ----------

    function installPointerBehaviour(root, content) {
        let down = null;
        // Touch browsers snap a near miss onto the closest sentence. Only a finger
        // that really landed on the text counts, so the margins stay free for
        // showing and hiding the controls.
        const missedText = sentence => !!down && down.type !== "mouse" &&
            ![...sentence.getClientRects()].some(r =>
                down.x >= r.left - 2 && down.x <= r.right + 2 && down.y >= r.top - 2 && down.y <= r.bottom + 2);

        content.addEventListener("click", event => {
            const sentence = event.target.closest(".cnr-sentence");
            if (sentence && ui.anchorArmed) {
                if (!missedText(sentence)) bsAnchor(st.queue.findIndex(item => item.element === sentence));
                return;
            }
            if (!sentence || cfg.sentenceClick !== "play" || missedText(sentence)) return;
            const index = st.queue.findIndex(item => item.element === sentence);
            if (index >= 0) jumpTo(index);
        });
        content.addEventListener("dblclick", event => {
            const sentence = event.target.closest(".cnr-sentence");
            if (!sentence || cfg.sentenceClick !== "double") return;
            const index = st.queue.findIndex(item => item.element === sentence);
            if (index < 0) return;
            getSelection()?.removeAllRanges();
            dictionary.dismiss();
            jumpTo(index);
        });

        // A tap on empty page area shows or hides the controls; in paginated
        // reading the outer edges turn the page.
        listen(root, "pointerdown", event => {
            down = { x: event.clientX, y: event.clientY, time: performance.now(), type: event.pointerType, popup: !!root.querySelector("#cnr-dictionary-popup,.cx-popover") };
        }, true);
        // Travel is measured from pointer events: a touch "click" may be reported
        // some distance from where the finger actually was.
        listen(root, "pointerup", event => {
            if (down) down.travel = Math.hypot(event.clientX - down.x, event.clientY - down.y);
        }, true);
        listen(root, "click", event => {
            const start = down;
            down = null;
            if (!start || event.target.closest(".cx-ui,#cnr-dictionary-popup,.cnr-selection-actions,#cnr-page-nav,button,a,input")) return;
            if (performance.now() - start.time > 500 || start.travel > 10) return;
            if (start.popup || getSelection()?.toString()) { closePopover(); return; }
            const under = document.elementFromPoint(start.x, start.y);
            if (under?.closest?.(".cnr-sentence") && cfg.sentenceClick !== "off") {
                if (root.dataset.chrome === "on") showChrome();
                return;
            }
            const fraction = start.x / innerWidth;
            if (cfg.navigation === "paginated" && cfg.tapZones && (fraction < 0.18 || fraction > 0.82)) {
                const forwardOnLeft = cfg.orientation === "vertical";
                void turnPage((fraction < 0.18) === forwardOnLeft ? 1 : -1);
                return;
            }
            if (start.type === "mouse") showChrome();
            else toggleChrome();
        });
        listen(document, "pointerdown", event => {
            const popover = st.root?.querySelector(".cx-popover");
            if (popover && !popover.contains(event.target) && !ui.popoverAnchor?.contains(event.target)) closePopover();
        }, true);
        listen(root, "pointermove", event => {
            if (event.pointerType !== "mouse") return;
            // The corner that holds the floating buttons must not summon the bar over them.
            if (!ui.refs.mini.hidden && event.clientX > innerWidth - 170 && event.clientY > innerHeight - 110) return;
            if (event.clientY > innerHeight - 110 && !curlHeld() && !curlGripAt(event.clientX, event.clientY)) showChrome();
        });
        holdChromeOnUse();
    }

    // Using the bars keeps them on screen.
    function holdChromeOnUse() {
        // Hiding a bar makes it "leave" the pointer; that must not bring it back.
        const keep = () => { if (st.root?.dataset.chrome === "on") showChrome(); };
        const node = ui.refs.dock;
        node.addEventListener("pointerenter", keep);
        node.addEventListener("pointerleave", keep);
        node.addEventListener("pointerdown", () => showChrome());
        node.addEventListener("focusin", () => showChrome());
    }

    // =====================================
    // v3 features: resume, history, stats, sleep timer, hands-free reading,
    // media keys, wake lock, command search and help
    // =====================================

    const PROGRESS_KEY = "cnr-progress-v1";
    const STATS_KEY = "cnr-stats-v1";
    const CHAPTERS_KEY = "cnr-chapters-v1"; // every chapter opened: { "book|url": { book, url, line, quote, title, name, percent, time } }

    // ---------- Reading position and history ----------

    function readProgress() {
        return readStore(PROGRESS_KEY, {});
    }

    function saveProgress() {
        if (!st.active || navPending || !ui.progressReady || !st.queue.length) return;
        const item = st.queue[shownIndex()];
        const section = item?.element.closest(".cnr-chapter");
        if (!section) return;
        const items = [...section.querySelectorAll(".cnr-sentence")];
        const line = items.indexOf(item.element);
        const all = readProgress();
        const old = all[navBook] || {};
        const url = section.dataset.url;
        const visited = [...new Set([...(old.visited || []), url])].slice(-1500);
        if (old.url === url && old.line === line && visited.length === (old.visited || []).length) return;
        all[navBook] = {
            url, line, quote: item.text, visited,
            title: section.querySelector("h2")?.textContent || "",
            name: bookTitle(),
            percent: Math.round((line + 1) / Math.max(1, items.length) * 100),
            time: Date.now()
        };
        const recent = Object.entries(all).sort((a, b) => b[1].time - a[1].time).slice(0, 40);
        writeStore(PROGRESS_KEY, Object.fromEntries(recent));
        const log = readStore(CHAPTERS_KEY, {});
        log[navBook + "|" + url] = { book: navBook, ...all[navBook] };
        delete log[navBook + "|" + url].visited;
        writeStore(CHAPTERS_KEY, Object.fromEntries(Object.entries(log).sort((a, b) => b[1].time - a[1].time).slice(0, 600)));
    }

    // Every chapter read, newest first. Books read before chapters were logged still show their last chapter.
    function readChapterHistory() {
        const log = readStore(CHAPTERS_KEY, {});
        for (const [book, entry] of Object.entries(readProgress())) {
            const key = book + "|" + entry.url;
            if (!log[key]) log[key] = { book, ...entry, visited: undefined };
        }
        return Object.values(log).filter(entry => entry && entry.url && entry.time).sort((a, b) => b.time - a.time);
    }

    function restoreProgress() {
        const saved = readProgress()[navBook];
        const section = st.content?.querySelector(".cnr-chapter");
        if (cfg.resumePosition && saved && section && saved.url === section.dataset.url && saved.line > 1) {
            const items = [...section.querySelectorAll(".cnr-sentence")];
            const target = findSentence(items, saved.line, saved.quote) || items[Math.min(saved.line, items.length - 1)];
            const index = st.queue.findIndex(q => q.element === target);
            if (index >= 0 && !isNarrating()) {
                st.index = ui.viewIndex = index;
                scrollToSentence(target, "instant");
                flashSentence(target);
                offerAction(nt("Resumed where you left off", "已回到上次閱讀位置"), nt("Start of chapter", "回到章首"), () => {
                    seekTo(0, { play: false });
                    if (cfg.navigation !== "paginated") scrollTo({ top: 0 });
                });
            }
        }
        ui.progressReady = true;
        refreshView();
    }

    // Opens a chapter from history: here if this site has it, otherwise on the site it was read on.
    function openSavedChapter(entry) {
        const mark = { line: entry.line, quote: entry.quote };
        if (entry.book === navBook) return navJump(entry.url, mark);
        if (bookSiblings().has(entry.book)) {
            const url = localChapterUrl(entry);
            if (url) return navJump(url, { ...mark, title: entry.title });
        }
        saveProgress();
        location.assign(entry.url);
    }

    // ---------- Reading time ----------

    const dayKey = (date = new Date()) =>
        `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

    function readingMinutes(days) {
        const stats = readStore(STATS_KEY, {});
        let total = 0;
        for (let i = 0; i < days; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            total += stats[dayKey(date)] || 0;
        }
        return Math.round(total / 60);
    }

    function startTracking() {
        ui.lastActivity = Date.now();
        const touch = () => { ui.lastActivity = Date.now(); };
        for (const type of ["pointerdown", "keydown", "wheel", "touchstart", "mousemove"]) {
            listen(window, type, touch, { passive: true, capture: true });
        }
        const timer = setInterval(() => {
            if (!st.active) return;
            saveProgress();
            // Count time only while narrating or recently interacting with a visible page.
            const listening = st.playing && !st.paused;
            const reading = !document.hidden && (auto.on || Date.now() - ui.lastActivity < 90000);
            if (!listening && !reading) return;
            const stats = readStore(STATS_KEY, {});
            stats[dayKey()] = (stats[dayKey()] || 0) + 5;
            writeStore(STATS_KEY, Object.fromEntries(Object.entries(stats).sort().slice(-90)));
        }, 5000);
        ui.cleanups.push(() => clearInterval(timer));
        listen(window, "pagehide", saveProgress);
    }

    // ---------- Sleep timer ----------

    function startSleep(choice) {
        cancelSleep(true);
        if (choice === "chapter") {
            const section = currentSection();
            if (!section) return;
            st.sleep = { chapter: section };
            setStatus(nt("Narration stops at the end of this chapter", "本章結束時停止朗讀"));
        } else {
            st.sleep = { minutes: choice, until: Date.now() + choice * 60000 };
            setStatus(nt(`Narration stops in ${choice} minutes`, `${choice} 分鐘後停止朗讀`));
        }
        syncChrome();
    }

    function cancelSleep(silent) {
        const had = !!st.sleep;
        st.sleep = null;
        if (st.audio) st.audio.volume = effectiveVolume();
        if (had && !silent) setStatus(nt("Sleep timer off", "已關閉睡眠定時"));
        syncChrome();
    }

    function sleepLabel() {
        if (!st.sleep) return "";
        if (st.sleep.chapter) return nt("ch.", "章");
        const seconds = Math.max(0, Math.ceil((st.sleep.until - Date.now()) / 1000));
        return seconds > 60 ? Math.ceil(seconds / 60) + nt("m", "分") : seconds + nt("s", "秒");
    }

    function tickSleep() {
        if (!st.sleep?.until) return;
        const left = (st.sleep.until - Date.now()) / 1000;
        if (left <= 0) {
            st.sleep = null;
            if (st.playing && !st.paused) pause();
            if (auto.on) stopAutoScroll();
            st.audio.volume = effectiveVolume();
            offerAction(nt("Sleep timer finished", "睡眠定時結束"), nt("15 more minutes", "再聽 15 分鐘"), () => {
                startSleep(15);
                if (st.paused || !st.playing) play();
            });
        } else if (left < 10) st.audio.volume = effectiveVolume() * left / 10;
    }

    // Called as the narrator moves to a new sentence.
    function sleepStopsHere() {
        const section = st.sleep?.chapter;
        if (!section) return false;
        if (st.index < st.queue.length && st.queue[st.index].element.closest(".cnr-chapter") === section) return false;
        st.sleep = null;
        return true;
    }

    // ---------- Hands-free reading ----------

    const auto = { on: false, frame: 0, last: 0, carry: 0, elapsed: 0, holdUntil: 0 };

    function toggleAutoScroll() {
        if (auto.on) return stopAutoScroll();
        if (!st.active || !st.queue.length) return;
        if (st.playing && !st.paused) pause();
        Object.assign(auto, { on: true, last: performance.now(), carry: 0, elapsed: 0, holdUntil: 0 });
        closePopover();
        auto.frame = requestAnimationFrame(autoStep);
        syncChrome();
        syncWakeLock();
        hideChrome(true);
    }

    function stopAutoScroll() {
        if (!auto.on) return;
        auto.on = false;
        cancelAnimationFrame(auto.frame);
        syncChrome();
        syncWakeLock();
        syncSettingsControls();
    }

    function autoStep(now) {
        if (!auto.on || !st.active) return;
        const delta = Math.min(0.1, (now - auto.last) / 1000);
        auto.last = now;
        if (now >= auto.holdUntil && !layerOpen() && !getSelection()?.toString()) {
            if (cfg.navigation === "paginated") {
                auto.elapsed += delta;
                if (auto.elapsed >= cfg.autoPageSeconds && !pageBusy) {
                    auto.elapsed = 0;
                    const last = pageChapter === [...st.content.querySelectorAll(".cnr-chapter")].at(-1);
                    if (last && pageIndex >= pageOffsets.length - 1 && !st.next) return stopAutoScroll();
                    void turnPage(1);
                }
            } else {
                auto.carry += cfg.autoScrollSpeed * delta;
                const pixels = Math.floor(auto.carry);
                if (pixels) {
                    auto.carry -= pixels;
                    if (cfg.orientation === "vertical") st.content.scrollBy({ left: -pixels, behavior: "instant" });
                    else scrollBy({ top: pixels, behavior: "instant" });
                }
            }
        }
        auto.frame = requestAnimationFrame(autoStep);
    }

    function holdAutoScroll() {
        auto.holdUntil = performance.now() + 1400;
    }

    // ---------- Media keys and lock screen ----------

    function syncMediaSession() {
        const session = navigator.mediaSession;
        if (!session || !st.active) return;
        try {
            session.playbackState = st.playing && !st.paused ? "playing" : "paused";
            const title = currentSection()?.querySelector("h2")?.textContent || "";
            if (window.MediaMetadata && title !== ui.mediaTitle) {
                ui.mediaTitle = title;
                session.metadata = new MediaMetadata({ title, artist: bookTitle() });
            }
        } catch {}
    }

    function installMediaSession() {
        const session = navigator.mediaSession;
        if (!session) return;
        const handlers = {
            play: () => { if (!st.playing || st.paused) play(); },
            pause: () => pause(),
            previoustrack: () => previousSentence(),
            nexttrack: () => nextSentence(),
            seekbackward: () => goChapter(-1),
            seekforward: () => goChapter(1)
        };
        for (const [action, handler] of Object.entries(handlers)) {
            try { session.setActionHandler(action, handler); } catch {}
        }
        ui.cleanups.push(() => {
            for (const action of Object.keys(handlers)) {
                try { session.setActionHandler(action, null); } catch {}
            }
            session.metadata = null;
            ui.mediaTitle = "";
        });
    }

    // ---------- Keep the screen awake ----------

    let wakeLock = null, wakeLockPending = false;
    async function syncWakeLock() {
        const wanted = st.active && !document.hidden && ((st.playing && !st.paused) || auto.on);
        if (!wanted) {
            wakeLock?.release().catch(() => {});
            wakeLock = null;
            return;
        }
        if (wakeLock || wakeLockPending || !navigator.wakeLock) return;
        wakeLockPending = true;
        try {
            wakeLock = await navigator.wakeLock.request("screen");
            wakeLock.addEventListener("release", () => { wakeLock = null; });
        } catch {} finally { wakeLockPending = false; }
    }

    // ---------- Speaking a selected word or phrase ----------

    let snippet = null;

    function stopSnippet() {
        const current = snippet;
        if (!current) return;
        snippet = null;
        current.request?.abort();
        current.audio?.pause();
        if (current.url) URL.revokeObjectURL(current.url);
        if (current.browser) window.speechSynthesis.cancel();
    }

    // Reads a selection with the narration voice from the local TTS server.
    // The browser voice is used when it is the chosen engine, or as the
    // fallback in automatic mode. Narration is paused first.
    async function speakSnippet(text) {
        stopSnippet();
        if (bsOn) bsCommand("pause");
        else if (st.playing && !st.paused) {
            // A paused browser utterance cannot survive a second one.
            if (st.browserSpeaking) {
                cancelPlayback();
                st.playing = false;
                updatePlayButton();
            } else pause();
        }
        const job = snippet = {};
        if (cfg.ttsEngine !== "browser") {
            try {
                job.request = requestAudio(text);
                const blob = (await job.request.promise).response;
                if (snippet !== job) return;
                if (!(blob instanceof Blob) || !blob.size) throw Error("Empty audio");
                job.url = URL.createObjectURL(blob);
                job.audio = new Audio(job.url);
                job.audio.playbackRate = clampNumber(Number(cfg.speed) || 1, SPEED_MIN, SPEED_MAX);
                job.audio.volume = effectiveVolume();
                job.audio.onended = () => { if (snippet === job) stopSnippet(); };
                await job.audio.play();
                return;
            } catch (error) {
                if (snippet !== job) return;
                job.audio?.pause();
                if (cfg.ttsEngine !== "auto") {
                    stopSnippet();
                    return setStatus(nt("The speech server did not answer", "語音伺服器沒有回應"));
                }
            }
        }
        if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
            stopSnippet();
            return setStatus("Browser speech synthesis is unavailable");
        }
        if (st.browserSpeaking) {
            cancelPlayback();
            st.playing = false;
            st.paused = false;
            updatePlayButton();
        }
        job.browser = true;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(cleanTTSText(text));
        const preferred = cfg.voice.startsWith("zh-TW") ? "zh-TW" : "zh-CN";
        const voices = window.speechSynthesis.getVoices();
        utterance.voice = voices.find(v => v.lang === preferred) || voices.find(v => /^zh/i.test(v.lang)) || null;
        utterance.lang = utterance.voice?.lang || preferred;
        utterance.rate = clampNumber(Number(cfg.speed) || 1, SPEED_MIN, SPEED_MAX);
        utterance.volume = effectiveVolume();
        window.speechSynthesis.speak(utterance);
    }

    // ---------- Command search ----------

    function commandList() {
        const settings = [
            ["appearance", nt("Appearance", "外觀")], ["reading", nt("Reading", "閱讀")], ["audio", nt("Listening", "聆聽")],
            ["background", nt("Background", "背景")], ["keyboard", nt("Keyboard", "鍵盤快捷鍵")], ["general", nt("General", "一般")]
        ];
        const actions = shortcutDefinitions
            .filter(([id]) => !["close", "command"].includes(id))
            .map(([id, label, , zh]) => ({ label: nt(label, zh || uiTranslate(label)), keys: bindingsFor(id)[0], run: () => shortcutAction(id)?.() }));
        return [
            ...actions,
            ...settings.map(([page, name]) => ({ label: nt("Settings: ", "設定：") + name, run: () => openSettings(page) })),
            ...Object.keys(themePalettes).map(key => ({ label: nt("Theme: ", "主題：") + themeName(key), run: () => applyTheme(key) })),
            { label: nt("Translucent panels", "半透明面板"), run: () => setSetting("panelStyle", "glass") },
            { label: nt("Solid panels", "不透明面板"), run: () => setSetting("panelStyle", "solid") },
            { label: nt("Bilibili sync", "Bilibili 同步"), run: () => { if (!bsOn) bsToggle(); bsPanel(true); } },
            { label: nt("Sleep timer: end of this chapter", "睡眠定時：本章結束"), run: () => startSleep("chapter") },
            { label: nt("Sleep timer: 30 minutes", "睡眠定時：30 分鐘"), run: () => startSleep(30) },
            { label: nt("Simplified characters", "簡體字"), run: () => setSetting("scriptConvert", "simplified", { apply: false, then: refreshScript }) },
            { label: nt("Traditional characters", "繁體字"), run: () => setSetting("scriptConvert", "traditional", { apply: false, then: refreshScript }) },
            { label: nt("Original characters", "原文字形"), run: () => setSetting("scriptConvert", "off", { apply: false, then: refreshScript }) },
            { label: nt("Reading history", "閱讀紀錄"), run: () => navOpen("recent", true) },
            { label: nt("Downloads for offline use", "離線下載"), run: () => downloadsOpen(window.__cnrApp ? "audio" : "text") },
            { label: nt("Close reader", "關閉閱讀器"), run: closeReader }
        ];
    }

    function openCommands() {
        if (!st.root) return;
        if (st.root.querySelector("#cx-command")) return st.root.querySelector("#cx-command").remove();
        closeLayers();
        const dialog = el("div");
        dialog.id = "cx-command";
        dialog.className = "cx-ui cx-modal";
        dialog.setAttribute("role", "dialog");
        dialog.setAttribute("aria-label", nt("Find an action or chapter", "尋找功能或章節"));
        const input = el("input");
        input.type = "search";
        input.placeholder = nt("Type an action, setting or chapter", "輸入功能、設定或章節");
        input.setAttribute("aria-label", input.placeholder);
        const list = el("div");
        list.className = "cx-command-list";
        list.setAttribute("role", "listbox");
        dialog.append(input, list);
        st.root.append(dialog);
        const commands = commandList();
        let matches = [], active = 0;
        const run = command => { dialog.remove(); command.run(); };
        const highlight = () => {
            [...list.children].forEach((n, i) => n.setAttribute("aria-selected", String(i === active)));
            list.children[active]?.scrollIntoView({ block: "nearest" });
        };
        const render = () => {
            const query = input.value.trim().toLowerCase();
            const words = query.split(/\s+/).filter(Boolean);
            matches = commands.filter(c => words.every(w => c.label.toLowerCase().includes(w)));
            if (query) {
                const chapters = sortedCatalog().filter(c => c.title.toLowerCase().includes(query)).slice(0, 8)
                    .map(c => ({ label: c.title, kind: nt("Chapter", "章節"), run: () => navJump(c.url) }));
                matches.push(...chapters, {
                    label: nt(`Search the text for “${input.value.trim()}”`, `在內文搜尋「${input.value.trim()}」`),
                    run: () => { navOpen("search", true); findInText(input.value.trim()); }
                });
            }
            active = 0;
            list.replaceChildren();
            for (const command of matches) {
                const b = button(list, "", () => run(command));
                b.setAttribute("role", "option");
                b.append(el("span", command.label));
                if (command.keys || command.kind) {
                    const key = el(command.keys ? "kbd" : "small", command.keys ? prettyKey(command.keys) : command.kind);
                    b.append(key);
                }
            }
            highlight();
        };
        input.oninput = render;
        input.onkeydown = event => {
            if (event.isComposing) return;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                active = (active + (event.key === "ArrowDown" ? 1 : -1) + matches.length) % Math.max(1, matches.length);
                highlight();
            } else if (event.key === "Enter" && matches[active]) { event.preventDefault(); run(matches[active]); }
            else if (event.key === "Escape") { event.preventDefault(); dialog.remove(); }
        };
        for (const type of ["wheel", "touchstart", "touchmove", "touchend"]) dialog.addEventListener(type, e => e.stopPropagation(), { passive: true });
        render();
        input.focus();
    }

    // ---------- Help ----------

    function openHelp() {
        if (!st.root) return;
        if (st.root.querySelector("#cx-help")) return st.root.querySelector("#cx-help").remove();
        closeLayers();
        const dialog = el("div");
        dialog.id = "cx-help";
        dialog.className = "cx-ui cx-modal";
        dialog.setAttribute("role", "dialog");
        dialog.setAttribute("aria-label", nt("Shortcuts and gestures", "快捷鍵與手勢"));
        const header = el("div");
        header.className = "cx-drawer-header";
        header.append(el("h2", nt("Shortcuts and gestures", "快捷鍵與手勢")));
        iconButton(header, "close", nt("Close", "關閉"), () => dialog.remove());
        const body = el("div");
        body.className = "cx-help-body";
        const keys = el("dl");
        for (const [id, label, , zh] of shortcutDefinitions) {
            const bound = bindingsFor(id);
            if (!bound.length) continue;
            const term = el("dt");
            for (const key of bound) term.append(el("kbd", prettyKey(key)));
            keys.append(term, el("dd", nt(label, zh || uiTranslate(label))));
        }
        const gestures = el("dl");
        for (const [gesture, result] of [
            [nt("Click a sentence", "點擊句子"), nt("Narrate from there", "從該句開始朗讀")],
            [nt("Select text", "選取文字"), nt("Highlight, note, look up, translate, copy", "標記、批註、查詢、翻譯、複製")],
            [nt("Alt + click", "Alt + 點擊"), nt("Look up a word", "查詢詞語")],
            [nt("Ctrl + click", "Ctrl + 點擊"), nt("Search the wiki", "搜尋維基")],
            [nt("Tap empty space", "點擊空白處"), nt("Show or hide controls", "顯示或隱藏控制列")],
            [nt("Tap a page edge", "點擊頁面邊緣"), nt("Turn the page (paginated)", "翻頁（分頁模式）")],
            [nt("Swipe", "滑動"), nt("Turn the page (paginated)", "翻頁（分頁模式）")],
            [nt("Hold a page edge and drag", "按住頁邊拖動"), nt("Curl the page; pull it back to undo (double-page spread with Realistic curl)", "捲起書頁，拖回即還原（雙頁展開的擬真捲頁）")],
            [nt("Drag the sentence bar", "拖動句子條"), nt("Preview and jump within the chapter", "預覽並跳轉")],
            ["Ctrl / ⌘ + K", nt("Find any action", "尋找任何功能")],
            [nt("Media keys", "媒體鍵"), nt("Play, pause, previous and next sentence", "播放、暫停、上下句")]
        ]) gestures.append(el("dt", gesture), el("dd", result));
        body.append(keys, gestures);
        dialog.append(header, body);
        st.root.append(dialog);
        dialog.addEventListener("wheel", e => e.stopPropagation(), { passive: true });
        header.querySelector("button").focus();
    }

    // ---------- Lifecycle ----------

    function startFeatures(content) {
        installMediaSession();
        startTracking();
        startChromeSync();
        listen(window, "scroll", refreshView, { passive: true });
        content.addEventListener("scroll", refreshView, { passive: true });
        for (const type of ["wheel", "touchstart", "pointerdown"]) listen(window, type, holdAutoScroll, { passive: true, capture: true });
        listen(document, "visibilitychange", () => { syncWakeLock(); if (document.hidden) saveProgress(); });
        listen(document, "fullscreenchange", () => showChrome());
    }

    function stopFeatures() {
        saveProgress();
        ui.progressReady = false;
        stopAutoScroll();
        stopSnippet();
        st.sleep = null;
        clearTimeout(ui.hideTimer);
        clearTimeout(ui.viewTimer);
        clearTimeout(ui.anchorTimer);
        ui.anchorArmed = false;
        clearInterval(ui.syncTimer);
        for (const cleanup of ui.cleanups.splice(0)) {
            try { cleanup(); } catch (error) { console.warn("[Novel Reader]", error); }
        }
        wakeLock?.release().catch(() => {});
        wakeLock = null;
        ui.refs = {};
        ui.chapterCache = null;
        ui.noteElements = new Set();
        ui.popoverAnchor = null;
        ui.viewIndex = 0;
    }

    // =====================================
    // v3 settings drawer
    // =====================================

    function themeName(key) {
        const names = {
            original: ["Original", "原版"], paper: ["Paper", "紙白"], amber: ["Amber", "琥珀"], nord: ["Nord", "北境"],
            jade: ["Jade", "青玉"], lavender: ["Lavender", "薰衣草"], sepia: ["Dark Sepia", "深棕"], custom: ["Custom", "自訂"]
        };
        return nt(...(names[key] || [key, key]));
    }

    const FONT_NAMES = [
        ["serif", "Default Serif", "預設明體"], ["sans", "Default Sans", "預設黑體"], ["kai", "Kai", "楷體"],
        ["wenkai", "LXGW WenKai", "霞鶩文楷"], ["wenkaiMono", "LXGW WenKai Mono", "霞鶩文楷等寬"],
        ["guankiap", "GuanKiapTsingKhai", "原俠正楷"], ["mingTC", "Ming (Traditional)", "繁體明體"],
        ["songSC", "Song (Simplified)", "简体宋体"], ["heiTC", "Hei (Traditional)", "繁體黑體"], ["heiSC", "Hei (Simplified)", "简体黑体"],
        ["pingfang", "PingFang", "蘋方"], ["sourceHanSerif", "Source Han Serif", "思源宋體"], ["sourceHanSans", "Source Han Sans", "思源黑體"],
        ["notoSerif", "Noto Serif CJK", "Noto 明體"], ["notoSans", "Noto Sans CJK", "Noto 黑體"], ["mono", "Default Mono", "等寬"]
    ];

    function fontChoices() {
        const options = FONT_NAMES.map(([value, en, zh]) => [value, nt(en, zh)]);
        for (const family of Array.isArray(cfg.installedFonts) ? cfg.installedFonts : []) options.push(["system:" + family, family]);
        if (!options.some(o => o[0] === cfg.font)) options.push([cfg.font, String(cfg.font).replace(/^system:/, "")]);
        return options;
    }

    function refreshFontMenus() {
        if (!st.root) return;
        for (const menu of st.root.querySelectorAll('select[data-cnr-setting="font"]')) {
            menu.replaceChildren(...fontChoices().map(([value, name]) => new Option(name, value)));
            menu.value = cfg.font;
        }
    }

    function addCustomFont() {
        const name = prompt(nt("Exact name of an installed font family (fc-list : family)", "輸入已安裝字型的完整名稱"));
        if (!name?.trim()) return;
        const family = name.trim();
        cfg.manualFonts = [...new Set([...(cfg.manualFonts || []), family])];
        cfg.installedFonts = [...new Set([...(cfg.installedFonts || []), family])];
        cfg.font = "system:" + family;
        refreshFontMenus();
        applySettings();
    }

    function chooseBackgroundImage() {
        const input = el("input");
        input.type = "file";
        input.accept = "image/*";
        input.onchange = () => {
            const file = input.files?.[0];
            if (!file || !st.root) return;
            aiDisable();
            if (st.image) URL.revokeObjectURL(st.image);
            st.image = URL.createObjectURL(file);
            Object.assign(st.root.style, {
                backgroundImage: `url("${st.image}")`, backgroundSize: "cover",
                backgroundPosition: "center", backgroundAttachment: "fixed"
            });
        };
        input.click();
    }

    function resetBackground() {
        aiDisable();
        st.root.style.backgroundImage = "none";
        if (st.image) { URL.revokeObjectURL(st.image); st.image = null; }
        cfg.background = themePalettes[cfg.lastThemePreset]?.[0] || defaults.background;
        applySettings();
    }

    // Accept only values that match the type of each default.
    function sanitizeSettings(incoming) {
        const next = freshSettings();
        for (const k of Object.keys(next)) {
            const v = incoming[k], d = next[k];
            if (typeof v !== typeof d || v === null) continue;
            if (typeof d === "number" && !Number.isFinite(v) && !(k === "speed" && Number.isFinite(Number(v)))) continue;
            if (themeKeys.includes(k) && !/^#[0-9a-f]{6}$/i.test(v)) continue;
            if (Array.isArray(d) && (!Array.isArray(v) || v.some(x => typeof x !== "string"))) continue;
            next[k] = v;
        }
        if (Number.isFinite(Number(incoming.speed))) next.speed = clampNumber(Number(incoming.speed), SPEED_MIN, SPEED_MAX);
        for (const k of ["manualFonts"]) {
            if (incoming[k] !== undefined) next[k] = incoming[k];
        }
        return next;
    }

    function replaceSettings(next) {
        cfg = next;
        resolvePageMargins();
        save();
        rebuildChrome("general");
        applyContentFilters();
    }

    function backupEverything() {
        saveProgress();
        downloadFile(`cnr-backup-${dayKey()}.json`, JSON.stringify({
            version: 2, settings: cfg, bookmarks: navMarks(), annotations: annotations(),
            progress: readProgress(), chapters: readStore(CHAPTERS_KEY, {}), stats: readStore(STATS_KEY, {}), books: readStore(BOOKS_KEY, null)
        }, null, 2));
    }

    function restoreBackup() {
        pickFile(text => {
            try {
                const data = JSON.parse(text);
                // A settings-only file from an earlier version.
                if (data.version === 1 && data.settings && typeof data.settings === "object" && !Array.isArray(data.settings)) {
                    if (!confirm(nt("Replace current reader preferences?", "要取代目前的偏好設定嗎？"))) return;
                    replaceSettings(sanitizeSettings(data.settings));
                    return setStatus(nt("Settings imported", "已匯入設定"));
                }
                if (data.version !== 2 || !Array.isArray(data.bookmarks) || !Array.isArray(data.annotations)) throw Error(nt("Not a reader backup file", "不是閱讀器備份檔"));
                if (!confirm(nt("Restore this backup? Bookmarks and notes are merged; settings are replaced.", "要還原備份嗎？書籤與批註會合併，設定會被取代。"))) return;
                navSave(mergeById(navMarks(), data.bookmarks.filter(validMark)));
                writeStore(annotationKey, mergeById(annotations(), data.annotations.filter(validAnnotation)));
                const progress = readProgress();
                for (const [book, entry] of Object.entries(data.progress || {})) {
                    if (entry && typeof entry.url === "string" && looksLikeChapter(entry.url) && !(progress[book]?.time > entry.time)) progress[book] = entry;
                }
                writeStore(PROGRESS_KEY, progress);
                const chapters = readStore(CHAPTERS_KEY, {});
                for (const [key, entry] of Object.entries(data.chapters || {})) {
                    if (entry && typeof entry.url === "string" && looksLikeChapter(entry.url) && !(chapters[key]?.time > entry.time)) chapters[key] = entry;
                }
                writeStore(CHAPTERS_KEY, chapters);
                const stats = readStore(STATS_KEY, {});
                for (const [day, seconds] of Object.entries(data.stats || {})) {
                    if (Number.isFinite(seconds)) stats[day] = Math.max(stats[day] || 0, seconds);
                }
                writeStore(STATS_KEY, stats);
                mergeBooks(data.books);
                replaceSettings(sanitizeSettings(data.settings || {}));
                navIndicators();
                setStatus(nt("Backup restored", "已還原備份"));
            } catch (error) { alert(nt("Restore failed: ", "還原失敗：") + error.message); }
        });
    }

    function resetPreferences() {
        if (!confirm(nt("Reset all reader preferences? Bookmarks, notes and history are kept.", "要重設所有偏好嗎？書籤、批註與紀錄會保留。"))) return;
        localStorage.removeItem(KEY);
        replaceSettings(freshSettings());
        setStatus(nt("Preferences reset", "偏好已重設"));
    }

    function addImageSettings(parent) {
        const fields = {};
        const body = settingsGroup(parent, nt("Image generation settings", "圖片生成設定"), { collapsed: true });
        const status = noteText(body, nt("Load the local backend defaults to edit.", "載入本機後端預設值後即可編輯。"));
        for (const [key, label] of [["width", nt("Width", "寬度")], ["height", nt("Height", "高度")], ["style", nt("Image style / positive prompt suffix", "圖片風格提示詞")], ["system_prompt", nt("Chapter analysis instructions", "章節分析指示")]]) {
            const row = el("label");
            row.className = "cx-row cx-stack";
            row.append(el("span", label));
            const numeric = key === "width" || key === "height";
            const input = el(numeric ? "input" : "textarea");
            if (numeric) Object.assign(input, { type: "number", min: 256, max: 1536, step: 64 });
            else input.rows = 4;
            row.append(input);
            body.append(row);
            fields[key] = input;
        }
        async function load() {
            try {
                const response = await http(AI_URL + "/settings").promise;
                const data = JSON.parse(response.responseText);
                for (const [k, v] of Object.entries(fields)) v.value = cfg.imageSettings[k] ?? data[k];
                status.textContent = nt("Ready", "就緒");
            } catch { status.textContent = nt("Start the updated image server first.", "請先啟動新版圖片伺服器。"); }
        }
        actionBar(body, [
            [nt("Load defaults / saved", "載入預設／已存"), load],
            [nt("Apply", "套用"), () => {
                const value = {};
                for (const [k, v] of Object.entries(fields)) value[k] = v.tagName === "INPUT" ? Number(v.value) : v.value;
                if (![value.width, value.height].every(n => Number.isInteger(n) && n >= 256 && n <= 1536 && n % 64 === 0) || value.width * value.height > 1572864 || !value.system_prompt.trim()) {
                    status.textContent = nt("Use multiples of 64, 256–1536 px, max 1.57 MP, and nonempty instructions.", "尺寸須為 64 的倍數（256–1536 px，最多 1.57 MP），且指示不可空白。");
                    return;
                }
                cfg.imageSettings = value; save(); aiEpoch++; aiBusy = false; aiSignature = ""; aiSince = Date.now();
                status.textContent = nt("Applied. Changed settings use a separate image cache.", "已套用，新設定使用獨立快取。");
            }, "primary"],
            [nt("Reset", "重設"), () => { cfg.imageSettings = {}; save(); aiEpoch++; aiBusy = false; aiSignature = ""; load(); }]
        ]);
        body.parentElement.addEventListener("toggle", () => { if (body.parentElement.open && !fields.width.value) load(); });
    }

    function buildShortcutEditor(parent) {
        const list = el("div");
        list.className = "cnr-shortcut-list";
        const note = noteLine(nt("Click a key box, then press a key. Up to two keys per action; Backspace clears. Browser shortcuts such as F11 are reserved.", "點擊按鍵框後按下按鍵。每個動作最多兩組；Backspace 清除。"));
        note.setAttribute("role", "status");
        parent.append(note, list);
        function render() {
            list.replaceChildren();
            for (const [id, label, original, zh] of shortcutDefinitions) {
                const row = el("div");
                row.className = "cnr-keyrow";
                const name = nt(label, zh || uiTranslate(label));
                row.append(el("span", name));
                const keys = bindingsFor(id);
                for (let i = 0; i < 2; i++) {
                    const field = button(row, keys[i] ? prettyKey(keys[i]) : "+", () => { field.textContent = nt("Press a key", "請按鍵"); field.focus(); });
                    field.className = "cx-keyfield";
                    field.dataset.cxKeys = "";
                    field.setAttribute("aria-label", `${name}, ${nt("key", "按鍵")} ${i + 1}: ${keys[i] ? prettyKey(keys[i]) : nt("none", "無")}`);
                    field.onblur = () => field.textContent = keys[i] ? prettyKey(keys[i]) : "+";
                    field.onkeydown = e => {
                        if (e.key === "Tab") return;
                        e.preventDefault(); e.stopImmediatePropagation();
                        if (e.key === "Escape") return field.blur();
                        if (e.key === "Backspace") { set(keys.filter((_, j) => j !== i)); return; }
                        const k = shortcutKey(e);
                        if (!k || /^(shift\+)?f(1[0-2]|[1-9])$/.test(k)) return;
                        const conflict = shortcutDefinitions.find(d => d[0] !== id && bindingsFor(d[0]).includes(k));
                        if (conflict) { note.textContent = nt("Already assigned to ", "已指派給：") + nt(conflict[1], conflict[3] || conflict[1]); return; }
                        const next = [...keys]; next[i] = k; set(next.filter(Boolean));
                    };
                }
                function set(keys) { cfg.shortcutBindings = { ...cfg.shortcutBindings, [id]: [...new Set(keys)] }; save(); note.textContent = nt("Shortcut saved", "快捷鍵已儲存"); render(); }
                iconButton(row, "reset", nt("Restore default for ", "還原預設：") + name, () => {
                    if (shortcutDefinitions.some(d => d[0] !== id && bindingsFor(d[0]).some(k => original.includes(k)))) { note.textContent = nt("Default key is assigned elsewhere; clear it first.", "預設按鍵已被使用，請先清除。"); return; }
                    const next = { ...cfg.shortcutBindings }; delete next[id]; cfg.shortcutBindings = next; save(); render();
                }, "mini");
                list.append(row);
            }
        }
        textButton(parent, nt("Reset all shortcuts", "重設所有快捷鍵"), () => { cfg.shortcutBindings = {}; save(); render(); });
        render();
    }

    function installSettings(root) {
        const panel = drawer("cnr-typography-panel", nt("Settings", "設定"));
        const search = el("input");
        search.type = "search";
        search.placeholder = nt("Search settings…", "搜尋設定…");
        search.setAttribute("aria-label", search.placeholder);
        search.className = "cnr-settings-search";
        const body = el("div");
        body.className = "cnr-settings-body";
        const tabs = el("div");
        tabs.className = "cnr-tabs";
        tabs.setAttribute("role", "tablist");
        const content = el("div");
        content.className = "cnr-settings-content";
        const empty = noteLine(nt("No setting matches that search.", "沒有符合的設定。"));
        empty.hidden = true;
        // Categories sit in a rail that folds down to icons.
        const rail = el("div");
        rail.className = "cnr-rail";
        const fold = button(rail, "", () => { cfg.railCollapsed = !cfg.railCollapsed; save(); syncRail(); });
        fold.className = "cnr-rail-fold";
        fold.insertAdjacentHTML("beforeend", icon("collapse"));
        const syncRail = () => {
            const icons = !!cfg.railCollapsed;
            body.dataset.rail = icons ? "icons" : "full";
            const label = icons ? nt("Show category names", "顯示分類名稱") : nt("Show icons only", "只顯示圖示");
            fold.title = label;
            fold.setAttribute("aria-label", label);
            fold.setAttribute("aria-expanded", String(!icons));
        };
        rail.prepend(tabs);
        syncRail();
        body.append(rail, content);
        panel.append(search, body);
        root.append(panel);

        const pages = new Map();
        function show(id) {
            search.value = "";
            applySearch();
            for (const [key, page] of pages) page.node.hidden = key !== id;
            for (const b of tabs.children) {
                b.dataset.active = String(b.dataset.page === id);
                b.setAttribute("aria-selected", String(b.dataset.page === id));
                if (b.dataset.page === id && matchMedia("(max-width: 720px)").matches) {
                    tabs.scrollLeft = b.offsetLeft - tabs.clientWidth / 2 + b.offsetWidth / 2;
                }
            }
            ui.settingsPage = id;
            content.scrollTop = 0;
        }
        function applySearch() {
            const q = search.value.trim().toLowerCase();
            content.classList.toggle("cx-searching", !!q);
            let found = false;
            for (const [key, page] of pages) {
                if (q) page.node.hidden = false;
                else page.node.hidden = key !== ui.settingsPage;
                let pageFound = false;
                for (const group of page.node.querySelectorAll(":scope > .cx-group")) {
                    const heading = group.firstElementChild.textContent.toLowerCase().includes(q);
                    let any = false;
                    for (const row of group.querySelectorAll(".cx-group-body > *")) {
                        const match = !q || heading || row.textContent.toLowerCase().includes(q);
                        row.classList.toggle("cnr-search-hidden", !match);
                        any ||= match && !row.hidden;
                    }
                    group.classList.toggle("cnr-search-hidden", !!q && !any);
                    if (q && any && !group.hidden) { pageFound = found = true; if (group.tagName === "DETAILS") group.open = true; }
                }
                page.node.classList.toggle("cnr-search-hidden", !!q && !pageFound);
            }
            empty.hidden = !q || found;
        }
        search.oninput = applySearch;
        panel._showPage = show;

        const page = (id, label, iconName) => {
            const node = el("div");
            node.className = "cnr-tab-page";
            node.append(Object.assign(el("h3", label), { className: "cx-page-title" }));
            content.append(node);
            const tab = button(tabs, "", () => show(id));
            tab.dataset.page = id;
            tab.setAttribute("role", "tab");
            tab.insertAdjacentHTML("beforeend", icon(iconName));
            tab.append(el("span", label));
            tab.title = label;
            pages.set(id, { node });
            return node;
        };
        const group = settingsGroup, toggle = toggleControl, slider = sliderControl,
            seg = segmentControl, pick = selectControl, colour = colorControl;
        const paged = () => cfg.navigation === "paginated";
        const continuous = () => !paged();
        const vertical = () => cfg.orientation === "vertical";
        const horizontal = () => !vertical();
        const spread = () => cfg.pageArrangement === "spread";
        const cinematic = () => effectiveTextLayout() === "transcript";
        const classic = () => !cinematic();
        const tts = () => !bsOn;

        // ----- Appearance -----
        let p = page("appearance", nt("Appearance", "外觀"), "palette");
        let g = group(p, nt("Theme", "主題"));
        themeCards(g);
        seg(g, nt("Panel style", "面板樣式"), "panelStyle", panelChoices(), { help: nt("Translucent panels let the page and background show through.", "半透明面板可透出內文與背景。") });
        slider(g, nt("Panel opacity", "面板不透明度"), "glassOpacity", 35, 90, 1, "%", { when: () => cfg.panelStyle !== "solid" });
        let sub = group(p, nt("Customize colours", "自訂顏色"), { collapsed: true });
        const themeState = noteText(sub, "");
        bind(themeState, () => themeState.textContent = nt("Current theme: ", "目前主題：") + themeName(cfg.themePreset));
        colour(sub, nt("Background colour", "背景顏色"), "background");
        colour(sub, nt("Text colour", "文字顏色"), "foreground");
        colour(sub, nt("Accent and hover colour", "強調與懸停色"), "cursorHighlightColor");
        colour(sub, nt("Spoken word highlight", "朗讀詞標記"), "classicHighlightColor", { when: classic });
        colour(sub, nt("Highlight text colour", "電影模式標記色"), "highlightColor", { when: cinematic });
        actionBar(sub, [[nt("Restore preset colours", "還原主題顏色"), () => applyTheme(cfg.themePreset === "custom" ? cfg.lastThemePreset || "original" : cfg.themePreset)]]);

        g = group(p, nt("Typography", "字型排版"), { reset: true });
        pick(g, nt("Chinese font", "中文字型"), "font", fontChoices());
        const preview = el("div", "天地不仁，以萬物為芻狗。");
        preview.className = "cx-row cnr-font-preview";
        g.append(preview);
        actionBar(g, [[nt("Load installed fonts", "載入已安裝字型"), () => loadSystemFonts()], [nt("Add font by name", "輸入字型名稱"), addCustomFont]]);
        slider(g, nt("Font size", "字體大小"), "size", 14, 56, 1, "px");
        slider(g, nt("Character spacing", "字距"), "letterSpacing", -2, 8, 0.5, "px");
        slider(g, nt("Line spacing", "行距"), "line", 1.2, 3, 0.1, "", { when: horizontal });
        slider(g, nt("Column spacing", "欄距"), "verticalSpacing", 1.1, 3, 0.1, "×", { when: vertical });
        slider(g, nt("Text width", "版面寬度"), "width", 450, 1800, 50, "px", { when: horizontal });
        slider(g, nt("Paragraph spacing", "段落間距"), "horizontalParagraphSpacing", 0, 2.5, 0.1, "em", { when: horizontal });
        slider(g, nt("Paragraph spacing", "段落間距"), "verticalParagraphSpacing", 0, 2.5, 0.1, "em", { when: vertical });
        toggle(g, nt("Indent paragraphs", "段首縮排"), "paragraphIndent", { when: horizontal });
        toggle(g, nt("Justify text", "左右對齊"), "justifyText", { when: () => horizontal() && classic() });
        seg(g, nt("Chinese script", "字形"), "scriptConvert", scriptChoices(), { apply: false, then: refreshScript, help: nt("Converts the text shown and narrated. The source page is not changed.", "轉換顯示與朗讀文字，不修改原網頁。") });

        g = group(p, nt("Eye comfort", "護眼"), { reset: true });
        slider(g, nt("Dim the screen", "調暗畫面"), "dim", 0, 70, 5, "%");
        slider(g, nt("Warm light", "暖色濾光"), "warmth", 0, 100, 5, "%");
        toggle(g, nt("Focus on the current paragraph", "聚焦目前段落"), "focusMode", { help: nt("Fades other paragraphs while a sentence is highlighted.", "有句子被標記時淡化其他段落。") });

        g = group(p, nt("Text visibility", "文字清晰度"), { collapsed: true, reset: true });
        slider(g, nt("Text shadow", "文字陰影"), "textShadow", 0, 100, 5, "%");
        slider(g, nt("Text outline", "文字描邊"), "textOutline", 0, 20, 1);
        slider(g, nt("Text glow", "文字光暈"), "textGlow", 0, 100, 5, "%");

        g = group(p, nt("Cinematic reader effects", "電影模式效果"), { when: cinematic, collapsed: true, reset: true });
        slider(g, nt("Text curvature", "文字弧度"), "textCurve", 0, 100, 1, "%");
        slider(g, nt("Active text size", "目前句子大小"), "activeScale", 80, 150, 1, "%");
        slider(g, nt("Active brightness", "目前句子亮度"), "activeBrightness", 20, 100, 5, "%");
        slider(g, nt("Inactive brightness", "其他句子亮度"), "inactiveBrightness", 10, 100, 5, "%");
        slider(g, nt("Distance fading", "距離淡化"), "distanceFade", 0, 100, 5, "%");

        // ----- Reading -----
        p = page("reading", nt("Reading", "閱讀"), "pages");
        g = group(p, nt("Layout", "版面"));
        seg(g, nt("Direction", "方向"), "orientation", [["horizontal", nt("Horizontal", "橫向")], ["vertical", nt("Vertical", "直向")]]);
        seg(g, nt("Movement", "瀏覽方式"), "navigation", [["continuous", nt("Scroll", "捲動")], ["paginated", nt("Pages", "分頁")]]);
        seg(g, nt("Reading layout", "閱讀版型"), "textLayout", [["classic", nt("Classic", "經典")], ["transcript", nt("Cinematic", "電影字幕")]], { when: continuous });
        toggle(g, nt("Resume where I left off", "回到上次閱讀位置"), "resumePosition");
        toggle(g, nt("Load the next chapter automatically", "自動載入下一章"), "autoLoad", { then: () => autoLoad() });

        // Everything that can sit over the page, in one place.
        g = group(p, nt("On screen", "畫面顯示"));
        toggle(g, nt("Keep the reading bar on screen", "固定顯示控制列"), "pinControls", { then: () => showChrome() });
        toggle(g, nt("Chapter progress line", "章節進度線"), "progressLine", { then: () => updateSceneProgress(), help: nt("A thin line along the bottom edge while the reading bar is hidden.", "控制列隱藏時，在底部顯示細進度線。") });
        toggle(g, nt("Page number and arrows", "頁碼與翻頁箭頭"), "showPageNavigator", { when: paged });
        const clockPlace = () => cfg.showClock ? cfg.clockCorner : "off";
        pick(g, nt("Clock", "時鐘"), "clockPlace", [["off", nt("Off", "關閉")], ["tl", nt("Top left", "左上")], ["tr", nt("Top right", "右上")], ["bl", nt("Bottom left", "左下")], ["br", nt("Bottom right", "右下")]], {
            apply: false, read: clockPlace,
            then: place => { delete cfg.clockPlace; cfg.showClock = place !== "off"; if (cfg.showClock) cfg.clockCorner = place; applySettings(); }
        });
        slider(g, nt("Clock size", "時鐘大小"), "clockSize", 10, 26, 1, "px", { when: () => cfg.showClock });
        slider(g, nt("Clock opacity", "時鐘不透明度"), "clockOpacity", 10, 100, 5, "%", { when: () => cfg.showClock });
        toggle(g, nt("Floating play and locate buttons", "浮動播放與定位按鈕"), "floatingButtons", { help: nt("The two round buttons at the bottom right while the reading bar is hidden.", "控制列隱藏時，右下角的兩個圓形按鈕。") });
        toggle(g, nt("Status messages", "狀態訊息"), "showStatus", { then: () => { if (!cfg.showStatus && st.status) st.status.style.visibility = "hidden"; } });
        pick(g, nt("Note markers", "批註標記"), "annotationStyle", [["dotted", nt("Dotted underline", "點狀底線")], ["solid", nt("Solid underline", "實線底線")], ["highlight", nt("Highlight", "螢光標記")], ["hidden", nt("Hidden", "隱藏")]]);

        g = group(p, nt("Pages", "分頁"), { when: paged, reset: true });
        pick(g, nt("Page arrangement", "頁面配置"), "pageArrangement", [["single", nt("Single page", "單頁")], ["centered", nt("Centered page", "置中頁面")], ["spread", nt("Double-page spread", "雙頁展開")]]);
        slider(g, nt("Centered page width", "置中頁面寬度"), "centeredPageWidth", 40, 90, 5, "%", { when: () => cfg.pageArrangement === "centered" });
        pick(g, nt("Page animation", "翻頁動畫"), "pageAnimation", () => [["slide", nt("Slide", "滑動")], ["crossfade", nt("Crossfade", "淡入淡出")], ["curl", nt("Lightweight page turn", "輕量翻頁")],
            ...(spread() ? [["realistic", nt("Realistic curl", "擬真捲頁")]] : []), ["none", nt("None", "無")]],
            // The saved choice returns with the double-page spread.
            { read: () => cfg.pageAnimation === "realistic" && !spread() ? "curl" : cfg.pageAnimation });
        noteText(g, nt("Hold either page edge and drag to turn it as slowly as you like. Pull it back, or press Esc, to put it down.", "按住任一頁邊拖動即可慢慢翻頁；拖回原位或按 Esc 即可放回。"), { when: () => spread() && cfg.pageAnimation === "realistic" });
        slider(g, nt("Animation duration", "動畫時間"), "pageAnimationDuration", 150, 1000, 50, "ms", { when: () => cfg.pageAnimation !== "none" });
        toggle(g, nt("Turn pages during narration", "朗讀時自動翻頁"), "autoPageTurn");

        g = group(p, nt("Page turning gestures", "翻頁手勢"), { when: paged, collapsed: true });
        toggle(g, nt("Tap page edges to turn", "點擊邊緣翻頁"), "tapZones");
        toggle(g, nt("Touchscreen swipes", "觸控滑動"), "touchPageSwipe");
        toggle(g, nt("Touchpad and mouse wheel", "觸控板與滾輪"), "wheelPageSwipe");
        const swipeNow = () => Object.keys(SWIPE_PRESETS).find(name => Object.entries(SWIPE_PRESETS[name]).every(([k, v]) => Number(cfg[k]) === v)) || "";
        seg(g, nt("Swipe sensitivity", "滑動靈敏度"), "swipeSensitivity", [["low", nt("Low", "低")], ["normal", nt("Normal", "一般")], ["high", nt("High", "高")]], {
            apply: false, read: swipeNow, when: () => cfg.touchPageSwipe || cfg.wheelPageSwipe,
            then: name => { Object.assign(cfg, SWIPE_PRESETS[name]); delete cfg.swipeSensitivity; save(); syncSettingsControls(); }
        });

        g = group(p, nt("Margins", "邊距"), { collapsed: true, reset: true, when: () => paged() || vertical() });
        slider(g, nt("Top margin", "上邊距"), "verticalTop", 20, 150, 5, "px", { when: () => vertical() && continuous() });
        slider(g, nt("Bottom margin", "下邊距"), "verticalBottom", 40, 180, 5, "px", { when: () => vertical() && continuous() });
        resolvePageMargins();
        for (const orientation of ["horizontal", "vertical"]) {
            for (const [part, en, zh, max] of [["Top", "Top margin", "上邊距", 180], ["Bottom", "Bottom margin", "下邊距", 180], ["Side", "Side margins", "左右邊距", 180], ["Gutter", "Centre gutter", "中縫寬度", 240]]) {
                slider(g, nt(en, zh), orientation + "Page" + part, 0, max, 1, "px", {
                    when: () => paged() && cfg.orientation === orientation && (part !== "Gutter" || spread())
                });
            }
        }

        // ----- Listening -----
        p = page("audio", nt("Listening", "聆聽"), "headphones");
        g = group(p, nt("Source", "來源"));
        sourceSwitch(g);
        bsStatusCard(g, true);
        g = group(p, nt("Voice", "語音"), { when: tts, reset: true });
        pick(g, nt("Engine", "引擎"), "ttsEngine", ENGINES.map(e => [e[0], nt(e[1], e[2])]), { apply: false, then: restartVoice });
        pick(g, nt("Voice", "語音"), "voice", VOICES.map(v => [v[0], `${v[1]} (${nt(v[3], v[2])})`]), { apply: false, then: restartVoice });
        slider(g, nt("Speed", "速度"), "speed", SPEED_MIN, SPEED_MAX, 0.05, "×");
        slider(g, nt("Volume", "音量"), "volume", 0, 100, 5, "%", { then: () => { cfg.muted = false; applySettings(); } });
        slider(g, nt("Gap between sentences", "句間停頓"), "gap", 0, 1500, 50, "ms");
        seg(g, nt("Repeat each sentence", "重複每一句"), "repeatSentence", [[1, nt("Off", "關閉")], [2, "2×"], [3, "3×"], [0, "∞"]], { apply: false, then: () => { st.repeatDone = 0; syncChrome(); } });
        seg(g, nt("Highlight", "標記"), "highlightMode", [["sentence", nt("Sentence", "句子")], ["word", nt("Word / phrase", "詞語")], ["character", nt("Character", "字元")]]);
        pick(g, nt("Highlight style", "標記樣式"), "highlightStyle", [["borderless", nt("Borderless", "無邊框")], ["original", nt("Compact", "緊湊")]], { when: classic });
        g = group(p, nt("Sentences", "句子"));
        pick(g, nt("Play from a sentence", "從某句開始播放"), "sentenceClick", [["play", nt("Click it", "單擊")], ["double", nt("Double-click it", "雙擊")], ["off", nt("Never on click", "點擊不播放")]]);
        pick(g, nt("Sentence grouping", "分句方式"), "grouping", [["normal", nt("Normal", "一般")], ["dialogue", nt("Dialogue-aware", "對話感知")], ["paragraph", nt("Paragraph", "段落")]], { apply: false, then: () => { applySettings(); changeGrouping(); } });
        g = group(p, nt("Matching the video", "影片匹配"), { when: () => bsOn, collapsed: true, reset: true, resetKeys: ["biliReorder", "biliPinyin", "biliGranularity"] });
        bsMatchingControls(g);

        // ----- Background -----
        p = page("background", nt("Background", "背景"), "image");
        g = group(p, nt("Background", "背景"), { reset: true });
        actionBar(g, [[nt("Choose image", "選擇圖片"), chooseBackgroundImage], [nt("Reset background", "重設背景"), resetBackground]]);
        pick(g, nt("Overlay", "遮罩"), "overlayMode", [["none", nt("No overlay", "無遮罩")], ["full", nt("Darken entire background", "整體調暗")], ["panel", nt("Dark panel behind text", "文字後深色面板")]]);
        slider(g, nt("Overlay darkness", "遮罩深度"), "overlayOpacity", 0, 95, 5, "%", { when: () => cfg.overlayMode !== "none" });
        slider(g, nt("Background blur", "背景模糊"), "overlayBlur", 0, 20, 1, "px", { when: () => cfg.overlayMode !== "none" });
        g = group(p, nt("AI chapter backgrounds", "AI 章節背景"));
        toggle(g, nt("Automatic AI backgrounds", "自動 AI 背景"), "aiBackground", { apply: false, then: () => { cfg.aiBackground ? aiStart() : aiStop(); syncSettingsControls(); }, help: nt("Needs the local image server.", "需要本機圖片伺服器。") });
        aiStatus = noteText(g, cfg.aiBackground ? nt("Waiting for chapter…", "等待章節…") : nt("Disabled", "已停用"), { when: () => cfg.aiBackground });
        actionBar(g, [[nt("Retry background", "重試背景"), () => { if (cfg.aiBackground) { aiSignature = ""; aiSeq++; aiTick(); } }]], { when: () => cfg.aiBackground });
        toggle(g, nt("Pre-generate the next chapter's background", "預先生成下一章背景"), "aiPrefetch", { apply: false, then: () => { aiSignature = ""; }, when: () => cfg.aiBackground });
        toggle(g, nt("Slow zoom while reading", "閱讀時緩慢縮放"), "cinematicZoom", { when: () => cfg.aiBackground && continuous() });
        slider(g, nt("Maximum zoom", "最大縮放"), "zoomIntensity", 0, 50, 1, "%", { when: () => cfg.aiBackground && continuous() && cfg.cinematicZoom });
        g = group(p, nt("Passage visualization", "段落視覺化"));
        pick(g, nt("Image aspect ratio", "圖片長寬比"), "passageRatio", [["auto", nt("Automatic", "自動")], ["16:9", "16:9"], ["4:3", "4:3"], ["1:1", "1:1"], ["9:16", "9:16"]]);
        addImageSettings(p);

        // ----- Keyboard -----
        p = page("keyboard", nt("Keyboard", "鍵盤"), "keyboard");
        g = group(p, nt("Keyboard shortcuts", "鍵盤快捷鍵"));
        toggle(g, nt("Reverse arrow keys in vertical reading", "直向閱讀時反轉方向鍵"), "reverseVerticalArrows");
        actionBar(g, [[nt("View shortcuts and gestures", "查看快捷鍵與手勢"), openHelp]]);
        buildShortcutEditor(g);

        // ----- General -----
        p = page("general", nt("General", "一般"), "sliders");
        g = group(p, nt("Language", "語言"));
        seg(g, nt("Interface language", "介面語言"), "uiLanguage", [["en", "English"], ["zh", "繁體中文"]], { apply: false, then: () => navLabels() });

        g = group(p, nt("This device", "此裝置"));
        const kinds = { phone: nt("Phone", "手機"), tablet: nt("Tablet", "平板"), desktop: nt("Computer", "電腦") };
        noteText(g, nt(`Detected: ${kinds[DEVICE]}. Text size, line spacing, margins and how a sentence starts playing start out to suit it.`, `偵測到：${kinds[DEVICE]}。文字大小、行距、邊距與播放方式預設已配合此裝置。`));
        actionBar(g, [[nt("Use this device's defaults", "套用此裝置的預設"), () => { Object.assign(cfg, DEVICE_START[DEVICE] || DESKTOP_START); applySettings(); syncSettingsControls(); setStatus(nt("Text size, spacing and sentence click reset for this device", "已重設此裝置的文字與點擊設定")); }]]);

        const dict = { then: () => dictionary.dismiss() };
        const enabled = () => cfg.dictionaryEnabled;
        g = group(p, nt("Dictionary", "字典"));
        toggle(g, nt("Enable dictionary", "啟用字典"), "dictionaryEnabled", dict);
        toggle(g, nt("Alt + click lookup", "Alt + 點擊查詢"), "dictionaryAlt", { ...dict, when: enabled });
        toggle(g, nt("Lookup button on selection", "選取時顯示查詢"), "dictionarySelection", { ...dict, when: enabled });
        seg(g, nt("Selection toolbar", "選取工具列"), "selectionToolbar", [["icons", nt("Icons", "圖示")], ["labels", nt("Icons and names", "圖示與名稱")]], { help: nt("The row of actions that appears when you select text.", "選取文字時出現的操作列。") });
        slider(g, nt("Popup font size", "彈窗字體大小"), "dictionarySize", 12, 28, 1, "px", { when: enabled });
        noteText(g, nt("Alt-click a word or select text to look it up. Chinese definitions are fetched on demand; the English dictionary and fetched Chinese definitions are cached on this device.", "按住 Alt 點擊詞語或選取文字即可查詢。中文釋義按需下載，英文字典與已下載釋義快取於本機。"), { when: enabled });
        g = group(p, nt("Dictionary results", "查詢結果"), { when: enabled, collapsed: true });
        for (const [key, en, zh] of [["dictionaryChinese", "Chinese definitions (萌典)", "中文釋義（萌典）"], ["dictionaryEnglish", "English definitions (CC-CEDICT)", "英文釋義（CC-CEDICT）"], ["dictionaryPinyin", "Show pinyin", "顯示拼音"], ["dictionaryAlternatives", "Alternative word matches", "其他詞語匹配"], ["dictionaryGoogle", "Google fallback link", "Google 搜尋連結"]]) toggle(g, nt(en, zh), key, dict);

        g = group(p, nt("Content filters", "內容過濾"), { collapsed: true });
        noteText(g, nt("Filters change both the displayed text and the narration. They take effect when you press Apply.", "過濾規則同時影響顯示與朗讀，按下套用後生效。"));
        const editor = (label, help, key, placeholder) => {
            const row = el("label");
            row.className = "cx-row cx-stack";
            row.append(el("span", label), Object.assign(el("small", help), { className: "cx-help-text" }));
            const area = el("textarea");
            area.value = cfg[key] || "";
            area.placeholder = placeholder;
            area.rows = 4;
            row.append(area);
            g.append(row);
            return area;
        };
        const remove = editor(nt("Hide unwanted paragraphs", "隱藏不需要的段落"), nt("One phrase per line. Matching paragraphs are hidden.", "每行一個詞句，符合的段落會隱藏。"), "removeLines", "温馨提示：");
        const replace = editor(nt("Replace words or phrases", "取代詞句"), nt("One rule per line: original => replacement", "每行一條規則：原文 => 取代文字"), "replaceRules", "错别字 => 正确文字");
        actionBar(g, [[nt("Apply text filters", "套用過濾"), () => {
            cfg.removeLines = remove.value;
            cfg.replaceRules = replace.value;
            save();
            applyContentFilters();
            setStatus("Text filters applied to loaded chapters");
        }, "primary"]]);

        g = group(p, nt("Your data", "資料管理"));
        noteText(g, nt("A backup holds settings, bookmarks, notes, history and reading time.", "備份包含設定、書籤、批註、紀錄與閱讀時間。"));
        actionBar(g, [[nt("Back up", "備份"), backupEverything, "primary"], [nt("Restore", "還原"), restoreBackup], [nt("Reset preferences", "重設偏好"), resetPreferences, "danger"]]);

        content.append(empty);
        show(pages.has(ui.settingsPage) ? ui.settingsPage : "appearance");
    }

    // Rebuilds every control, for language changes and imported settings.
    function rebuildChrome(page) {
        if (!st.root) return;
        const settingsOpen = !!st.root.querySelector("#cnr-typography-panel.open");
        closePopover();
        for (const id of ["cnr-navigation", "cnr-typography-panel", "cnr-bili-panel", "cx-command", "cx-help"]) st.root.querySelector("#" + id)?.remove();
        const old = ui.refs;
        const preserved = [old.layer, old.mini, old.miniBack, st.root.querySelector("#cx-comfort"), st.root.querySelector("#cnr-chapter-meter")];
        preserved.forEach(n => n?.remove());
        installChrome(st.root);
        installLibrary(st.root);
        installSettings(st.root);
        holdChromeOnUse();
        applySettings();
        updatePlayButton();
        showChrome();
        if (settingsOpen) openSettings(page);
    }

    // =====================================
    // Appearance: reading-surface rules from v2, then the v3 interface
    // =====================================

    const CX_CSS = String.raw`
/* Reading surface */
#cnr-root #cnr-content .cnr-bookmarked { position: relative; }
            #cnr-root {
                --bg: #000;
                --fg: #eee;
                --size: 24px;
                --line: 2;
                --width: 850px;
                --font: serif;

                min-height: 100vh;
                background-color: var(--bg);
                color: var(--fg);
                position: relative;
                z-index: 1;
            }

            #cnr-root * {
                box-sizing: border-box;
            }
            #cnr-content {
                width: min(
                    calc(100% - 36px),
                    var(--width)
                );
                margin: auto;
                padding: 105px 0 100px;
                font: var(--size)/var(--line) var(--font);
                overflow-wrap: anywhere;
                letter-spacing: var(--tracking);
                text-shadow: var(--text-shadow);
                -webkit-text-stroke: var(--text-outline) rgba(0,0,0,.9);
                position: relative;
                z-index: 2;
            }

            #cnr-root::before {
                content: "";
                position: fixed;
                inset: 0;
                pointer-events: none;
                z-index: 1;
                background: rgba(0,0,0,var(--overlay-alpha));
                backdrop-filter: blur(var(--overlay-blur));
                display: none;
            }

            #cnr-root[data-overlay="full"]::before {
                display: block;
            }

            #cnr-root[data-overlay="panel"] #cnr-content {
                background: rgba(0,0,0,var(--overlay-alpha));
                backdrop-filter: blur(var(--overlay-blur));
                border-radius: 16px;
                padding-left: 28px;
                padding-right: 28px;
            }
            #cnr-content h2 {
                text-align: center;
                font-size: 1.25em;
                margin: 0 0 2em;
            }

            #cnr-content p {
                margin: 0 0 var(--horizontal-paragraph-spacing, .9em);
                text-indent: 2em;
                white-space: pre-wrap;
            }

            #cnr-content section {
                margin-bottom: 65px;
            }

            .cnr-sentence {
                cursor: pointer;
                border-radius: 3px;
                transition: background .12s;
            }

        #cnr-content {
            text-shadow:
                var(--text-shadow),
                0 0 3px rgba(0, 0, 0, var(--text-glow, .5)),
                0 0 8px rgba(0, 0, 0, var(--text-glow, .5)),
                0 0 18px rgba(0, 0, 0, var(--text-glow, .5)),
                0 3px 6px rgba(0, 0, 0, var(--text-glow, .5));
        }

        /* Preserve crisp edges on Chinese characters */

        #cnr-content .cnr-sentence {
            -webkit-text-stroke:
                var(--text-outline, 0px) rgba(0, 0, 0, .95);
            paint-order: stroke fill;
        }
        #cnr-root #cnr-content .cnr-silent {user-select:none;cursor:default;}
        #cnr-root[data-text-layout="transcript"] #cnr-content .cnr-silent {display:block;opacity:.55;}
        #cnr-root[data-text-layout="transcript"] #cnr-content p {text-indent:0;text-align:center;}
        #cnr-root[data-text-layout="transcript"] #cnr-content .cnr-sentence {display:block;opacity:var(--cnr-fade,.55);transform:translateX(var(--cnr-curve,0px));background:transparent!important;box-shadow:none!important;transition:opacity .2s;}
        #cnr-root[data-text-layout="transcript"] #cnr-content .cnr-sentence:hover {opacity:.9;}
        #cnr-root[data-text-layout="transcript"] #cnr-content .cnr-sentence.cnr-speaking {opacity:var(--active-brightness,1);transform:scale(var(--active-scale,1));color:var(--fg)!important;background:transparent!important;box-shadow:none!important;text-shadow:0 2px 12px #000!important;-webkit-text-stroke:var(--text-outline,0px) #000;}
      #cnr-root #cnr-content, #cnr-root #cnr-content p, #cnr-root #cnr-content .cnr-sentence {font-family:var(--font)!important;}
        #cnr-root[data-text-layout="classic"] #cnr-content .cnr-sentence:hover,
        #cnr-root[data-text-layout="classic"] #cnr-content .cnr-sentence.cnr-speaking:hover {
            background-color: var(--cnr-hover-highlight-bg) !important;
        }
        #cnr-root[data-text-layout="classic"] #cnr-content .cnr-sentence.cnr-speaking {
            color: var(--fg) !important;
            background-color: rgba(5,12,25,.88) !important;
            box-shadow: 0 0 0 2px var(--cnr-hover-highlight-border) !important;
            text-shadow: var(--text-shadow) !important;
        }
        #cnr-root[data-text-layout="classic"] #cnr-content .cnr-sentence.cnr-speaking .cnr-spoken-word {
            color: inherit !important;
            background: color-mix(in srgb, var(--classic-highlight-color) 45%, transparent) !important;
            box-shadow: none !important;
            border-radius: 2px;
            -webkit-box-decoration-break: clone;
            box-decoration-break: clone;
        }
        #cnr-root[data-text-layout="transcript"] #cnr-content .cnr-sentence,
        #cnr-root[data-text-layout="transcript"] #cnr-content .cnr-sentence:hover,
        #cnr-root[data-text-layout="transcript"] #cnr-content .cnr-sentence.cnr-speaking {
            background: transparent !important;
            box-shadow: none !important;
        }
        #cnr-root[data-text-layout="transcript"] #cnr-content .cnr-sentence.cnr-speaking .cnr-spoken-word {
            color: var(--highlight-color) !important;
            background: transparent !important;
            box-shadow: none !important;
            text-shadow: 0 0 8px var(--highlight-color) !important;
        }
        #cnr-root[data-text-layout="classic"] .cnr-cinematic-highlight-settings,
        #cnr-root[data-text-layout="transcript"] .cnr-classic-highlight-settings {
            display: none !important;
        }
      #cnr-root[data-text-layout="classic"] #cnr-content .cnr-sentence.cnr-speaking,
      #cnr-root[data-text-layout="classic"] #cnr-content .cnr-sentence.cnr-speaking:hover {color:var(--active-fg)!important;background-color:rgba(5,12,25,.88)!important;}
      #cnr-root[data-text-layout="classic"] #cnr-content .cnr-sentence.cnr-speaking:hover {background-image:none!important;background-color:var(--cnr-hover-highlight-bg)!important;}
      #cnr-root[data-orientation="vertical"] #cnr-content {writing-mode:vertical-rl;text-orientation:mixed;touch-action:pan-x pinch-zoom;width:100%!important;max-width:none!important;height:100dvh;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;margin:0!important;padding:var(--vertical-top) 40px var(--vertical-bottom)!important;line-height:var(--vertical-spacing);}
      #cnr-root[data-orientation="vertical"] #cnr-content .cnr-chapter {margin:0 0 0 2em!important;}
      #cnr-root[data-orientation="vertical"] #cnr-content p {margin:0 0 0 var(--vertical-paragraph-spacing, .7em)!important;}
      #cnr-root[data-orientation="vertical"][data-text-layout="transcript"] #cnr-content .cnr-sentence {transform:translateY(var(--cnr-curve,0px));}
      #cnr-root[data-orientation="vertical"][data-text-layout="transcript"] #cnr-content .cnr-sentence.cnr-speaking {transform:scale(var(--active-scale,1));}
      #cnr-root[data-orientation="vertical"] {position:fixed!important;inset:0!important;min-height:0!important;overflow:hidden!important;}
      #cnr-root[data-orientation="vertical"] #cnr-content {height:100%!important;min-height:0!important;box-sizing:border-box!important;overflow-y:clip!important;overscroll-behavior:none;overflow-wrap:anywhere;}
      #cnr-root[data-orientation="vertical"] #cnr-content :is(.cnr-chapter,p,.cnr-sentence) {max-inline-size:100%;overflow-wrap:anywhere;}
      #cnr-root .cnr-selection-actions > button[data-cnr-action="Lookup"] { --cnr-action-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.7%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M12%207v14M3%204h4a5%205%200%200%201%205%203%205%205%200%200%201%205-3h4v15h-4a5%205%200%200%200-5%202%205%205%200%200%200-5-2H3z%22%2F%3E%3C%2Fsvg%3E"); }
      #cnr-root .cnr-selection-actions > button[data-cnr-action="Visualize"] { --cnr-action-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.7%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%223%22%20y%3D%223%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%223%22%2F%3E%3Ccircle%20cx%3D%228%22%20cy%3D%228%22%20r%3D%221.5%22%2F%3E%3Cpath%20d%3D%22m3%2017%205-5%204%204%204-6%205%206%22%2F%3E%3C%2Fsvg%3E"); }
      #cnr-root .cnr-selection-actions > button[data-cnr-action="Copy"] { --cnr-action-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.7%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%228%22%20y%3D%228%22%20width%3D%2212%22%20height%3D%2213%22%20rx%3D%222%22%2F%3E%3Cpath%20d%3D%22M16%208V5a2%202%200%200%200-2-2H5a2%202%200%200%200-2%202v10a2%202%200%200%200%202%202h3%22%2F%3E%3C%2Fsvg%3E"); }
      #cnr-root .cnr-selection-actions > button[data-ri-wiki] { --cnr-action-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.7%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%204h4v16H4zM10%204h4v16h-4zM16%205l3-1%205%2015-3%201z%22%2F%3E%3C%2Fsvg%3E"); }
      #cnr-root:not([data-navigation="paginated"]) .cnr-pagination-only {display:none!important;}
      #cnr-root[data-navigation="paginated"] {position:fixed!important;inset:0!important;overflow:hidden!important;min-height:0!important;}
      #cnr-root[data-navigation="paginated"] #cnr-content {position:absolute!important;inset:var(--page-top) var(--page-margin) max(var(--page-bottom),56px)!important;width:auto!important;max-width:none!important;height:auto!important;margin:0!important;padding:0!important;overflow:hidden!important;box-sizing:border-box!important;touch-action:pinch-zoom;}
      #cnr-root[data-navigation="paginated"][data-overlay="panel"] #cnr-content {background:transparent!important;backdrop-filter:none!important;border-radius:0!important;}
      #cnr-root[data-navigation="paginated"][data-overlay="panel"]::before {display:block;inset:0 var(--page-panel-right,40px) 0 var(--page-panel-left,40px);border-radius:16px;}
      #cnr-root[data-navigation="paginated"] .cnr-chapter:not([data-page-visible="true"]) {display:none!important;}
      #cnr-root[data-navigation="paginated"] #cnr-content .cnr-chapter {margin:0!important;}
      #cnr-root[data-navigation="paginated"][data-page-navigator="false"][data-orientation="horizontal"] #cnr-content {bottom:var(--page-bottom)!important;}
      #cnr-root[data-navigation="paginated"][data-page-navigator="false"][data-orientation="vertical"] #cnr-content {bottom:var(--page-bottom)!important;}
      #cnr-root[data-navigation="paginated"][data-orientation="horizontal"] #cnr-content {left:max(var(--page-margin),calc((100% - var(--width))/2))!important;right:max(var(--page-margin),calc((100% - var(--width))/2))!important;}
      #cnr-root[data-navigation="paginated"][data-orientation="horizontal"] .cnr-chapter {height:var(--page-height);width:var(--page-width);column-width:var(--page-width);column-gap:0;column-fill:auto;}
      #cnr-root[data-navigation="paginated"][data-orientation="vertical"] #cnr-content {top:var(--page-top)!important;bottom:max(var(--page-bottom),56px)!important;}
      #cnr-root[data-navigation="paginated"][data-orientation="vertical"] .cnr-chapter::after {content:"";display:block;block-size:var(--page-width);inline-size:1px;pointer-events:none;}
      #cnr-root:not([data-page-arrangement="centered"]) .cnr-centered-only {display:none!important;}
      #cnr-root[data-navigation="paginated"][data-page-arrangement="centered"] #cnr-content {left:calc(var(--centered-inset) + var(--page-margin))!important;right:calc(var(--centered-inset) + var(--page-margin))!important;}
      #cnr-root[data-navigation="paginated"][data-page-arrangement="spread"][data-orientation="horizontal"] #cnr-content {left:var(--page-margin)!important;right:var(--page-margin)!important;}
      #cnr-root[data-navigation="paginated"][data-page-arrangement="spread"][data-orientation="horizontal"] .cnr-chapter {column-width:var(--leaf-width);column-count:2;column-gap:var(--leaf-gap);}
      #cnr-root[data-navigation="paginated"][data-page-arrangement="spread"][data-orientation="horizontal"] #cnr-content[style*="--spread-scroll-end"]::after {content:"";position:absolute;left:var(--spread-scroll-end);top:0;width:1px;height:1px;pointer-events:none;}
      #cnr-root[data-navigation="paginated"][data-orientation="vertical"] .cnr-vertical-leaf {display:block;box-sizing:border-box;inline-size:var(--page-height);padding:0;overflow:visible;}
      #cnr-root #cnr-spread-seam {position:fixed;left:50%;top:48px;bottom:48px;width:1px;transform:translateX(-50%);background:currentColor;opacity:.13;pointer-events:none;z-index:2;}
      #cnr-root #cnr-spread-seam[hidden] {display:none!important;}
      #cnr-root #cnr-page-nav[hidden], #cnr-root:not([data-page-arrangement="spread"]) .cnr-spread-only {display:none!important;}
            padding-inline: .16em;
            padding-block: .09em;
            border-radius: .16em;
            -webkit-box-decoration-break: clone;
            box-decoration-break: clone;
        }
        #cnr-root[data-text-layout="classic"][data-highlight-style="soft"] #cnr-content .cnr-sentence.cnr-speaking {
            box-shadow: 0 0 0 1px color-mix(in srgb, var(--cursor-highlight-color) 20%, transparent) !important;
        }
        #cnr-root[data-text-layout="classic"][data-highlight-style="borderless"] #cnr-content .cnr-sentence.cnr-speaking {
            box-shadow: none !important;
        }
        #cnr-root[data-text-layout="classic"]:is([data-highlight-style="soft"],[data-highlight-style="borderless"]) #cnr-content .cnr-sentence.cnr-speaking .cnr-spoken-word {
            border-radius: .08em;
        }
      /* Keep cinematic decoration outside the scaled text surface. */
      #cnr-root[data-overlay="panel"][data-text-layout="transcript"] #cnr-content {
        background:transparent!important;backdrop-filter:none!important;
      }
      #cnr-root[data-overlay="panel"][data-text-layout="transcript"]::before {
        display:block; inset:0 max(0px,calc((100% - var(--cinema-panel-width))/2));
      }
      #cnr-root[data-overlay="panel"][data-text-layout="transcript"][data-orientation="vertical"]::before {
        inset:0;
      }
      /* Reserve paint space for cloned inline highlight decorations. */
      #cnr-root[data-navigation="paginated"] #cnr-content p {
        padding-inline:max(4px, .20em)!important;
      }
      #cnr-root[data-navigation="paginated"][data-orientation="horizontal"] #cnr-content p {
        padding-block:max(3px, .12em)!important;
        box-sizing:border-box;
      }
      #cnr-root[data-navigation="paginated"][data-highlight-style="soft"] #cnr-content .cnr-sentence.cnr-speaking {
        box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--cursor-highlight-color) 20%, transparent)!important;
      }
        #cnr-root #cnr-content .cnr-bookmarked::before{content:"";position:absolute;inset-inline-start:-.62em;inset-block-start:.02em;width:.42em;height:.65em;background:var(--fg);opacity:.65;clip-path:polygon(0 0,100% 0,100% 100%,50% 72%,0 100%);pointer-events:none;}
        #cnr-root[data-orientation="vertical"] #cnr-content .cnr-bookmarked::before{inset-inline-start:-.68em;inset-block-start:.08em;}
#cnr-root .cnr-selection-actions > button[data-cnr-action="Highlight"]{--cnr-action-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.7%22%3E%3Cpath%20d%3D%22M4%2020h16M6%2014l9-10%205%205-9%2010H6z%22%2F%3E%3C%2Fsvg%3E");}
#cnr-root .cnr-selection-actions > button[data-cnr-action="Add note"]{--cnr-action-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.7%22%3E%3Cpath%20d%3D%22M4%203h16v13l-5%205H4zM8%208h8M8%2012h8M15%2021v-5h5%22%2F%3E%3C%2Fsvg%3E");}
        #cnr-root[data-orientation="vertical"] #cnr-content {text-underline-position:left;}
        #cnr-root[data-annotation-style="dotted"] ::highlight(cnr-annotation-0){text-decoration-line:underline;text-decoration-style:dotted;text-decoration-color:var(--cnr-annotation-0)}
#cnr-root[data-annotation-style="solid"] ::highlight(cnr-annotation-0){text-decoration-line:underline;text-decoration-style:solid;text-decoration-color:var(--cnr-annotation-0)}
#cnr-root[data-annotation-style="highlight"] ::highlight(cnr-annotation-0){background-color:var(--cnr-annotation-0)}
#cnr-root[data-annotation-style="dotted"] ::highlight(cnr-annotation-1){text-decoration-line:underline;text-decoration-style:dotted;text-decoration-color:var(--cnr-annotation-1)}
#cnr-root[data-annotation-style="solid"] ::highlight(cnr-annotation-1){text-decoration-line:underline;text-decoration-style:solid;text-decoration-color:var(--cnr-annotation-1)}
#cnr-root[data-annotation-style="highlight"] ::highlight(cnr-annotation-1){background-color:var(--cnr-annotation-1)}
#cnr-root[data-annotation-style="dotted"] ::highlight(cnr-annotation-2){text-decoration-line:underline;text-decoration-style:dotted;text-decoration-color:var(--cnr-annotation-2)}
#cnr-root[data-annotation-style="solid"] ::highlight(cnr-annotation-2){text-decoration-line:underline;text-decoration-style:solid;text-decoration-color:var(--cnr-annotation-2)}
#cnr-root[data-annotation-style="highlight"] ::highlight(cnr-annotation-2){background-color:var(--cnr-annotation-2)}
#cnr-root[data-annotation-style="dotted"] ::highlight(cnr-annotation-3){text-decoration-line:underline;text-decoration-style:dotted;text-decoration-color:var(--cnr-annotation-3)}
#cnr-root[data-annotation-style="solid"] ::highlight(cnr-annotation-3){text-decoration-line:underline;text-decoration-style:solid;text-decoration-color:var(--cnr-annotation-3)}
#cnr-root[data-annotation-style="highlight"] ::highlight(cnr-annotation-3){background-color:var(--cnr-annotation-3)}
#cnr-root[data-annotation-style="dotted"] ::highlight(cnr-annotation-4){text-decoration-line:underline;text-decoration-style:dotted;text-decoration-color:var(--cnr-annotation-4)}
#cnr-root[data-annotation-style="solid"] ::highlight(cnr-annotation-4){text-decoration-line:underline;text-decoration-style:solid;text-decoration-color:var(--cnr-annotation-4)}
#cnr-root[data-annotation-style="highlight"] ::highlight(cnr-annotation-4){background-color:var(--cnr-annotation-4)}
#cnr-root[data-annotation-style="dotted"] ::highlight(cnr-annotation){text-decoration-line:underline;text-decoration-style:dotted;text-decoration-color:var(--cnr-annotation-color)}
        #cnr-root[data-annotation-style="solid"] ::highlight(cnr-annotation){text-decoration-line:underline;text-decoration-style:solid;text-decoration-color:var(--cnr-annotation-color)}
        #cnr-root[data-annotation-style="highlight"] ::highlight(cnr-annotation){background-color:var(--cnr-annotation-color)}


/* ============================================================
   Page frame
   ============================================================ */
html.cx-reading { scrollbar-width: none !important; }
html.cx-reading::-webkit-scrollbar,
html.cx-reading body::-webkit-scrollbar,
#cnr-root::-webkit-scrollbar { display: none !important; }
html.cx-reading body { margin: 0 !important; padding: 0 !important; max-width: none !important; width: auto !important; min-width: 0 !important; }

/* The controls are made from the reading theme's own paper and ink. */
#cnr-root {
    --cx-surface: color-mix(in srgb, var(--bg) 91%, var(--fg) 9%);
    --cx-raised: color-mix(in srgb, var(--bg) 82%, var(--fg) 18%);
    --cx-ink: var(--fg);
    --cx-ink-2: color-mix(in srgb, var(--fg) 72%, var(--bg));
    --cx-line: color-mix(in srgb, var(--fg) 16%, transparent);
    --cx-hover: color-mix(in srgb, var(--fg) 9%, transparent);
    --cx-active: color-mix(in srgb, var(--cx-accent) 22%, transparent);
    --cx-shadow: 0 14px 44px rgba(0, 0, 0, .38);
    --cx-ui-font: system-ui, -apple-system, "Segoe UI", "PingFang TC", "Noto Sans CJK TC", "Microsoft JhengHei", sans-serif;
    --cx-player-h: 80px;
    /* Panel material: solid by default, translucent when the reader asks for it. */
    --cx-panel: var(--cx-surface);
    --cx-panel-dense: var(--cx-surface);
    --cx-blur: none;
    --cx-sheen: 0 0 0 0 transparent;
    font: 14px/1.45 var(--cx-ui-font);
    color: var(--fg);
    text-align: start;
    -webkit-tap-highlight-color: transparent;
}
#cnr-root[data-tone="light"] {
    --cx-surface: color-mix(in srgb, var(--bg) 45%, #ffffff);
    --cx-raised: #ffffff;
    --cx-shadow: 0 12px 36px rgba(20, 24, 30, .18);
}

#cnr-root[data-panels="glass"] {
    --cx-panel: color-mix(in srgb, var(--cx-surface) var(--cx-glass, 62%), transparent);
    --cx-panel-dense: color-mix(in srgb, var(--cx-surface) calc(var(--cx-glass, 62%) + 12%), transparent);
    --cx-blur: blur(26px) saturate(165%);
    --cx-line: color-mix(in srgb, var(--fg) 18%, transparent);
    --cx-sheen: inset 0 1px 0 rgba(255, 255, 255, .09);
}

/* Host page styles must not reach the text or the controls. */
#cnr-root :where(#cnr-content *) { color: inherit; background: transparent; font: inherit; letter-spacing: inherit; text-transform: none; border: 0; box-shadow: none; float: none; }
#cnr-root :where(.cx-ui, .cx-ui *) {
    box-sizing: border-box; margin: 0; padding: 0; border: 0; background: none; box-shadow: none;
    font: inherit; color: inherit; letter-spacing: normal; text-transform: none; text-shadow: none;
    -webkit-text-stroke: 0; text-indent: 0; float: none; min-width: 0; text-decoration: none;
}
#cnr-root :where(.cx-ui button, .cx-ui input, .cx-ui select, .cx-ui textarea, button.cx-ui) {
    width: auto; height: auto; min-height: 0; max-width: 100%; appearance: none; -webkit-appearance: none; line-height: 1.35; transition: none;
}
#cnr-root :where(.cx-ui button, .cx-ui summary, button.cx-ui) { cursor: pointer; touch-action: manipulation; }
#cnr-root .cx-ui button:disabled, #cnr-root .cx-ui.cnr-bili-ui button:disabled { opacity: .4; cursor: default; }
#cnr-root .cx-ui [hidden], #cnr-root .cx-ui[hidden], #cnr-root [data-cx-bind][hidden], #cnr-root .cnr-search-hidden { display: none !important; }
#cnr-root .cx-ui :focus-visible, #cnr-root .cx-ui:focus-visible { outline: 2px solid var(--cx-accent); outline-offset: 1px; }
#cnr-root[data-tone="dark"] .cx-ui { color-scheme: dark; }
#cnr-root[data-tone="light"] .cx-ui { color-scheme: light; }

#cnr-root #cnr-controls-layer,
#cnr-root .cx-drawer,
#cnr-root .cx-popover,
#cnr-root .cx-modal,
#cnr-root #cnr-status,
#cnr-root .cx-load-error,
#cnr-root .cnr-selection-actions {
    font: 14px/1.45 var(--cx-ui-font);
    color: var(--cx-ink);
    writing-mode: horizontal-tb;
    direction: ltr;
    text-align: start;
    -webkit-font-smoothing: antialiased;
}
#cnr-root .cx-icon { width: 20px; height: 20px; flex: none; display: block; pointer-events: none; }

/* ============================================================
   Buttons and fields
   ============================================================ */
#cnr-root .cx-iconbtn { position: relative; display: inline-grid; place-items: center; flex: none; width: 40px; height: 40px; border-radius: 11px; color: var(--cx-ink); }
#cnr-root .cx-iconbtn:hover { background: var(--cx-hover); }
#cnr-root .cx-iconbtn:active { background: var(--cx-active); }
#cnr-root .cx-iconbtn[aria-expanded="true"] { background: var(--cx-active); }
#cnr-root .cx-iconbtn.cx-on { color: var(--cx-accent); background: var(--cx-active); }
#cnr-root .cx-iconbtn[data-badge]:not([data-badge=""])::after,
#cnr-root .cx-badge:not(:empty) { position: absolute; right: 1px; bottom: 0; padding: 0 4px; border-radius: 6px; background: var(--cx-accent); color: var(--cx-on-accent); font: 600 10px/15px var(--cx-ui-font); white-space: nowrap; pointer-events: none; }
#cnr-root .cx-iconbtn[data-badge]:not([data-badge=""])::after { content: attr(data-badge); }
#cnr-root .cx-badge:empty { display: none; }
#cnr-root .cx-iconbtn.cx-mini { width: 28px; height: 28px; border-radius: 8px; color: var(--cx-ink-2); }
#cnr-root .cx-iconbtn.cx-mini .cx-icon { width: 16px; height: 16px; }
#cnr-root .cx-iconbtn.cx-narrow-only { display: none; }

#cnr-root .cx-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 8px 13px; border: 1px solid var(--cx-line); border-radius: 10px; text-align: center; font-size: 13px; }
#cnr-root .cx-btn:hover { background: var(--cx-hover); }
#cnr-root .cx-btn.cx-chip { border-radius: 999px; padding: 6px 12px; white-space: nowrap; font-variant-numeric: tabular-nums; }
#cnr-root .cx-btn[aria-pressed="true"], #cnr-root .cx-btn.cx-chip[aria-expanded="true"] { background: var(--cx-active); border-color: var(--cx-accent); }
#cnr-root .cx-btn.cx-primary { background: var(--cx-accent); color: var(--cx-on-accent); border-color: transparent; font-weight: 600; }
#cnr-root .cx-btn.cx-primary:hover { background: color-mix(in srgb, var(--cx-accent) 88%, var(--fg)); }
#cnr-root .cx-btn.cx-danger { color: color-mix(in srgb, #e5484d 78%, var(--fg)); border-color: color-mix(in srgb, #e5484d 45%, transparent); }
#cnr-root .cx-btn.cx-quiet { border-color: transparent; color: var(--cx-ink-2); padding-inline: 6px; }
#cnr-root .cx-btn.cx-wide { width: 100%; flex: none; }

#cnr-root .cx-ui input:where([type="search"], [type="text"], [type="url"], [type="number"]),
#cnr-root .cx-ui textarea {
    background: color-mix(in srgb, var(--cx-ink) 5%, transparent); border: 1px solid var(--cx-line); border-radius: 10px; padding: 9px 11px; user-select: text;
}
#cnr-root .cx-ui textarea { width: 100%; resize: vertical; line-height: 1.6; }
#cnr-root .cx-ui input::placeholder, #cnr-root .cx-ui textarea::placeholder { color: var(--cx-ink-2); opacity: .75; }
#cnr-root .cx-ui input[type="search"]::-webkit-search-cancel-button { -webkit-appearance: searchfield-cancel-button; }
#cnr-root .cx-chips { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
#cnr-root .cx-chips:empty { display: none; }
#cnr-root .cx-note { color: var(--cx-ink-2); font-size: 12.5px; line-height: 1.55; }
#cnr-root .cx-ui kbd { display: inline-block; padding: 1px 7px; border: 1px solid var(--cx-line); border-bottom-width: 2px; border-radius: 6px; font: 12px/1.6 var(--cx-ui-font); white-space: nowrap; }

/* ============================================================
   Controls layer: one bar at the bottom
   ============================================================ */
#cnr-root #cnr-controls-layer { position: fixed; inset: 0; z-index: 2147483000; pointer-events: none; }
#cnr-root .cx-surface { border: 1px solid var(--cx-line); pointer-events: auto; }
#cnr-root .cx-cluster { display: flex; align-items: center; gap: 2px; }
#cnr-root .cx-cluster-end { justify-content: flex-end; }

#cnr-root #cnr-player-dock { position: absolute; left: 50%; bottom: max(10px, env(safe-area-inset-bottom)); transform: translateX(-50%); width: min(1040px, calc(100% - 24px)); transition: transform .22s ease, opacity .22s ease, visibility 0s; }
#cnr-root #cnr-player { width: 100%; display: flex; flex-direction: column; padding: 7px 10px; border-radius: 18px; box-shadow: var(--cx-shadow), var(--cx-sheen); }

/* The sentence ribbon sits along the top edge of the bar. */
#cnr-root .cx-ribbon-box { position: relative; margin: 0 6px 4px; }
#cnr-root #cx-ribbon { display: block; width: 100%; height: 15px; cursor: pointer; touch-action: none; border-radius: 3px; }
/* The ribbon is thin; the area that responds to the pointer is taller. */
#cnr-root .cx-ribbon-box::before { content: ""; position: absolute; inset: -7px 0 -3px; }
#cnr-root #cx-ribbon { position: relative; }
#cnr-root #cx-ribbon-tip { position: absolute; bottom: calc(100% + 14px); transform: translateX(-50%); width: max-content; max-width: min(380px, 80vw); display: flex; flex-direction: column; gap: 2px; padding: 9px 13px; border: 1px solid var(--cx-line); border-radius: 12px; background: color-mix(in srgb, var(--cx-surface) 96%, transparent); box-shadow: var(--cx-shadow); pointer-events: none; }
#cnr-root #cx-ribbon-tip small { color: var(--cx-ink-2); font-size: 11px; font-variant-numeric: tabular-nums; }
#cnr-root #cx-ribbon-tip span { font: 15px/1.65 var(--font); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }

#cnr-root .cx-bar { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); grid-template-areas: "info transport tools"; align-items: center; column-gap: 10px; }
#cnr-root .cx-info { grid-area: info; display: flex; align-items: center; gap: 2px; }
#cnr-root .cx-place { display: flex; flex: 0 1 auto; flex-direction: column; align-items: flex-start; overflow: hidden; }
#cnr-root #cnr-floating-title, #cnr-root .cx-subline { max-width: 100%; padding: 0 7px; border-radius: 6px; text-align: left; white-space: nowrap; overflow: hidden; }
#cnr-root #cnr-floating-title:hover, #cnr-root .cx-subline:hover { background: var(--cx-hover); }
#cnr-root #cnr-floating-title { display: block; text-overflow: ellipsis; font: 600 14.5px/1.5 var(--font); }
#cnr-root .cx-subline { display: flex; align-items: center; gap: 8px; color: var(--cx-ink-2); font-size: 11.5px; line-height: 1.5; font-variant-numeric: tabular-nums; }
#cnr-root .cx-subline span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#cnr-root .cx-subline span:empty { display: none; }
#cnr-root .cx-subline i { display: none; flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--cx-tone); }
#cnr-root .cx-subline[data-tone] { color: var(--cx-ink); }
#cnr-root .cx-subline[data-tone] i { display: block; }
#cnr-root [data-tone="idle"] { --cx-tone: var(--cx-ink-2); }
#cnr-root .cx-ui [data-tone="busy"] { --cx-tone: #e3b341; }
#cnr-root .cx-ui [data-tone="good"] { --cx-tone: #3fbf73; }
#cnr-root .cx-ui [data-tone="warn"] { --cx-tone: #f0883e; }
#cnr-root .cx-ui [data-tone="bad"] { --cx-tone: #f0525a; }
#cnr-root .cx-ui [data-tone="busy"] > i { animation: cx-pulse 1.1s ease-in-out infinite; }
@keyframes cx-pulse { 50% { opacity: .3; } }

/* "Back to narration" keeps its place and appears only when the voice is off screen. */
#cnr-root .cx-iconbtn.cx-return { visibility: hidden; }
#cnr-root .cx-iconbtn.cx-return.cx-away { visibility: visible; margin-left: 4px; background: var(--cx-accent); color: var(--cx-on-accent); }

#cnr-root .cx-transport { grid-area: transport; gap: 1px; justify-content: center; }
#cnr-root .cx-btn.cx-chip.cx-speed { min-width: 58px; margin-right: 6px; }
#cnr-root .cx-iconbtn.cx-play { width: 46px; height: 46px; margin-inline: 5px; border-radius: 50%; background: var(--cx-accent); color: var(--cx-on-accent); }
#cnr-root .cx-iconbtn.cx-play:hover { background: color-mix(in srgb, var(--cx-accent) 86%, var(--fg)); }
#cnr-root .cx-iconbtn.cx-play .cx-icon { width: 24px; height: 24px; }
#cnr-root .cx-transport > .cx-iconbtn:last-child { margin-left: 6px; }
#cnr-root.cnr-bili-active .cx-iconbtn.cx-chapter-step { opacity: .8; }
#cnr-root .cx-tools { grid-area: tools; }

#cnr-root .cx-expanded { display: flex; flex-direction: column; align-items: center; gap: 10px; max-height: min(42vh, 360px); overflow: auto; overscroll-behavior: contain; padding: 4px 4px 12px; margin-bottom: 8px; border-bottom: 1px solid var(--cx-line); }
#cnr-root .cx-now { font: 25px/1.75 var(--font); text-align: center; max-width: 34em; user-select: text; }
#cnr-root .cx-pinyin { color: var(--cx-ink-2); font-size: 13px; text-align: center; max-width: 60em; }
#cnr-root .cx-expanded > .cx-chips { justify-content: center; }
#cnr-root .cx-queue { width: 100%; list-style: none; }
#cnr-root .cx-queue li button { display: block; width: 100%; padding: 5px 10px; border-radius: 8px; color: var(--cx-ink-2); font: 14px/1.6 var(--font); text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#cnr-root .cx-queue li button:hover { background: var(--cx-hover); color: var(--cx-ink); }

#cnr-root #cnr-controls-layer.hidden #cnr-player-dock { transform: translate(-50%, calc(100% + 24px)); opacity: 0; visibility: hidden; transition: transform .22s ease, opacity .22s ease, visibility 0s .22s; }
#cnr-root #cnr-controls-layer.hidden #cnr-player { pointer-events: none; }

/* With the bar hidden: play, and the way back to the voice. */
#cnr-root :is(#cx-mini, #cx-mini-back) { position: fixed; z-index: 2147482900; right: max(16px, env(safe-area-inset-right)); bottom: max(16px, env(safe-area-inset-bottom)); width: 46px; height: 46px; border-radius: 50%; border: 1px solid var(--cx-line); box-shadow: var(--cx-shadow), var(--cx-sheen); opacity: .72; }
#cnr-root #cx-mini-back { right: calc(max(16px, env(safe-area-inset-right)) + 56px); color: var(--cx-accent); opacity: 1; }
#cnr-root #cx-mini:only-of-type, #cnr-root :is(#cx-mini, #cx-mini-back):is(:hover, :focus-visible) { opacity: 1; }
#cnr-root :is(#cx-mini, #cx-mini-back)[hidden] { display: none !important; }
#cnr-root[data-floating-buttons="false"] :is(#cx-mini, #cx-mini-back) { display: none !important; }

#cnr-root #cx-comfort { position: fixed; inset: 0; z-index: 2147483646; pointer-events: none; }
#cnr-root #cx-comfort :is(i, b) { position: absolute; inset: 0; display: block; }
#cnr-root #cx-comfort i { background: #000; opacity: var(--cx-dim, 0); }
#cnr-root #cx-comfort b { background: #ff8a14; mix-blend-mode: multiply; opacity: var(--cx-warm, 0); }

/* ============================================================
   Messages: one at a time, at the top, away from the bar
   ============================================================ */
#cnr-root #cnr-status { position: fixed; z-index: 2147483250; top: max(12px, env(safe-area-inset-top)); left: 50%; translate: -50% 0; display: flex; align-items: center; gap: 14px; width: max-content; max-width: min(560px, calc(100vw - 32px)); margin: 0; padding: 8px 16px; border: 1px solid var(--cx-line); border-radius: 999px; box-shadow: var(--cx-shadow), var(--cx-sheen); font-size: 13px; overflow-wrap: anywhere; pointer-events: none; transition: opacity .18s ease, visibility 0s; }
#cnr-root #cnr-status[style*="visibility: hidden"] { opacity: 0; transition: opacity .3s ease, visibility 0s .3s; }
#cnr-root #cnr-status:has(button) { pointer-events: auto; padding: 5px 5px 5px 16px; }
#cnr-root #cnr-status .cx-btn.cx-toast-action { flex: none; padding: 5px 13px; border: 0; border-radius: 999px; background: var(--cx-active); font-weight: 600; white-space: nowrap; }
@media (min-width: 900px) {
    /* Centred over the page that is still visible beside an open drawer. */
    #cnr-root:has(#cnr-typography-panel.open) #cnr-status { left: calc((100% - 520px) / 2); max-width: calc(100vw - 552px); }
    #cnr-root:has(#cnr-bili-panel) #cnr-status { left: calc((100% - 440px) / 2); max-width: calc(100vw - 472px); }
}

/* While choosing the sentence that is being heard. */
#cnr-root[data-anchor="true"] #cnr-content .cnr-sentence { cursor: crosshair; }
#cnr-root[data-anchor="true"] #cnr-content .cnr-sentence:hover { outline: 2px dashed var(--cx-accent); outline-offset: 2px; }

/* ============================================================
   Popovers
   ============================================================ */
#cnr-root .cx-popover { position: fixed; z-index: 2147483200; width: max-content; min-width: 250px; max-width: min(360px, calc(100vw - 16px)); max-height: calc(100dvh - 16px); overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; padding: 14px; border: 1px solid var(--cx-line); border-radius: 16px; box-shadow: var(--cx-shadow), var(--cx-sheen); animation: cx-rise .14s ease-out; }
#cnr-root .cx-popover h3 { font-size: 13px; font-weight: 650; margin-bottom: 10px; }
#cnr-root .cx-popover h4 { font-size: 12px; font-weight: 600; color: var(--cx-ink-2); margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--cx-line); }
#cnr-root .cx-popover-body { display: flex; flex-direction: column; gap: 3px; }
#cnr-root #cx-display { width: 360px; }
#cnr-root #cx-display .cx-popover-body { gap: 2px; }
#cnr-root .cx-popover .cx-row { padding: 6px 0; }
#cnr-root .cx-popover .cx-btn.cx-wide { margin-top: 6px; }
#cnr-root .cx-popover .cx-chips { padding-block: 6px; max-width: 300px; }
#cnr-root .cx-menu-item { display: flex; align-items: center; gap: 12px; width: 100%; padding: 8px 10px; border-radius: 10px; text-align: left; }
#cnr-root .cx-menu-item:hover { background: var(--cx-hover); }
#cnr-root .cx-menu-item span { display: flex; flex-direction: column; flex: 1; }
#cnr-root .cx-menu-item small { color: var(--cx-ink-2); font-size: 12px; }
#cnr-root .cx-menu-item[aria-pressed="true"] { background: var(--cx-active); }
#cnr-root .cx-menu-item[aria-pressed="true"]::after { content: ""; width: 5px; height: 10px; margin-right: 4px; border: solid var(--cx-accent); border-width: 0 2px 2px 0; transform: rotate(45deg) translateY(-2px); }
#cnr-root .cx-stepper { display: flex; align-items: center; justify-content: center; gap: 18px; padding-block: 2px; }
#cnr-root .cx-stepper output { min-width: 4.2em; text-align: center; font-size: 26px; font-weight: 600; font-variant-numeric: tabular-nums; }
#cnr-root .cx-stepper .cx-iconbtn { border: 1px solid var(--cx-line); }
/* The listening menu keeps one size, so the source switch never moves. */
#cnr-root #cx-listen { display: flex; flex-direction: column; width: 350px; height: min(540px, calc(100dvh - 104px)); overflow: hidden; }
#cnr-root #cx-listen > .cx-source { flex: none; padding-top: 0; }
#cnr-root #cx-listen > .cx-popover-body { flex: 1; min-height: 0; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-gutter: stable; margin-right: calc(-1 * var(--cx-gap, 0px)); }
#cnr-root #cx-listen > .cx-popover-body > * { flex: none; }
#cnr-root #cx-listen .cx-chips { max-width: none; }

/* One look for the source switch wherever it appears. */
#cnr-root .cx-source .cx-seg { width: 100%; }
#cnr-root .cx-source .cx-seg button { display: flex; align-items: center; justify-content: center; gap: 7px; height: 38px; padding-block: 0; white-space: nowrap; overflow: hidden; }
#cnr-root .cx-source .cx-seg button span { overflow: hidden; text-overflow: ellipsis; }
#cnr-root .cx-source .cx-seg .cx-icon { width: 17px; height: 17px; }
@keyframes cx-rise { from { opacity: 0; translate: 0 6px; } to { opacity: 1; translate: 0 0; } }

/* ============================================================
   Setting rows (settings drawer and popovers)
   ============================================================ */
#cnr-root .cx-themes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; padding-block: 6px 8px; }
#cnr-root .cx-theme { display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 4px 0; border-radius: 12px; font-size: 11.5px; }
#cnr-root .cx-theme > span:last-child { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--cx-ink-2); }
#cnr-root .cx-theme-sample { position: relative; display: grid; place-items: center; width: 100%; height: 44px; border: 1px solid var(--cx-line); border-radius: 10px; font: 17px/1 var(--font); }
#cnr-root .cx-theme-sample::after { content: ""; position: absolute; left: 22%; right: 22%; bottom: 6px; height: 3px; border-radius: 3px; background: var(--swatch); }
#cnr-root .cx-theme[aria-pressed="true"] .cx-theme-sample { outline: 2px solid var(--cx-accent); outline-offset: 2px; }
#cnr-root .cx-theme[aria-pressed="true"] > span:last-child { color: var(--cx-ink); font-weight: 600; }

#cnr-root .cx-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 10px 0; }
#cnr-root .cx-row-text { display: flex; flex-direction: column; gap: 2px; flex: 1 1 auto; }
#cnr-root .cx-row-label { font-size: 13.5px; }
#cnr-root .cx-help-text { color: var(--cx-ink-2); font-size: 12px; line-height: 1.5; }
#cnr-root .cx-switch-row { cursor: pointer; }
#cnr-root .cx-ui input.cx-switch { position: relative; flex: none; width: 40px; height: 24px; border-radius: 999px; background: color-mix(in srgb, var(--cx-ink) 22%, transparent); cursor: pointer; }
#cnr-root .cx-ui input.cx-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, .35); transition: left .14s ease; }
#cnr-root .cx-ui input.cx-switch:checked { background: var(--cx-accent); }
#cnr-root .cx-ui input.cx-switch:checked::after { left: 19px; background: var(--cx-on-accent); }
#cnr-root .cx-row.cx-stack { flex-direction: column; align-items: stretch; gap: 8px; }
#cnr-root .cx-seg { display: flex; gap: 3px; padding: 3px; border-radius: 12px; background: var(--cx-hover); }
#cnr-root .cx-seg button { flex: 1 1 0; padding: 7px 8px; border-radius: 9px; font-size: 13px; text-align: center; color: var(--cx-ink-2); }
#cnr-root .cx-seg button:hover { color: var(--cx-ink); }
#cnr-root .cx-seg button[aria-pressed="true"] { background: var(--cx-raised); color: var(--cx-ink); font-weight: 600; box-shadow: 0 1px 4px rgba(0, 0, 0, .22); }
#cnr-root .cx-ui select.cx-select { flex: 0 1 62%; max-width: 62%; padding: 8px 30px 8px 11px; border: 1px solid var(--cx-line); border-radius: 10px; background-color: color-mix(in srgb, var(--cx-ink) 5%, transparent); background-image: linear-gradient(45deg, transparent 50%, var(--cx-ink-2) 50%), linear-gradient(135deg, var(--cx-ink-2) 50%, transparent 50%); background-position: calc(100% - 16px) 52%, calc(100% - 11px) 52%; background-size: 5px 5px; background-repeat: no-repeat; font-size: 13px; text-overflow: ellipsis; cursor: pointer; }
#cnr-root .cx-ui select option { background: var(--cx-surface); color: var(--cx-ink); }
#cnr-root .cx-row.cx-slider-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 10px; }
#cnr-root .cx-value { display: flex; align-items: center; gap: 3px; }
#cnr-root .cx-ui input.cx-number { width: 58px; padding: 3px 5px; border-color: transparent; background: transparent; text-align: right; font-variant-numeric: tabular-nums; font-size: 13px; -moz-appearance: textfield; }
#cnr-root .cx-ui input.cx-number::-webkit-inner-spin-button { -webkit-appearance: none; }
#cnr-root .cx-ui input.cx-number:hover, #cnr-root .cx-ui input.cx-number:focus { border-color: var(--cx-line); }
#cnr-root .cx-unit { min-width: 26px; color: var(--cx-ink-2); font-size: 12px; }
#cnr-root .cx-ui input.cx-range { grid-column: 1 / -1; width: 100%; height: 24px; background: transparent; cursor: pointer; }
#cnr-root .cx-ui input.cx-range::-webkit-slider-runnable-track { height: 6px; border-radius: 999px; background: linear-gradient(to right, var(--cx-accent) var(--fill, 50%), color-mix(in srgb, var(--cx-ink) 16%, transparent) var(--fill, 50%)); }
#cnr-root .cx-ui input.cx-range::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; margin-top: -6px; border: 2px solid var(--cx-accent); border-radius: 50%; background: #fff; box-shadow: 0 1px 4px rgba(0, 0, 0, .35); }
#cnr-root .cx-ui input.cx-range::-moz-range-track { height: 6px; border-radius: 999px; background: color-mix(in srgb, var(--cx-ink) 16%, transparent); }
#cnr-root .cx-ui input.cx-range::-moz-range-progress { height: 6px; border-radius: 999px; background: var(--cx-accent); }
#cnr-root .cx-ui input.cx-range::-moz-range-thumb { width: 14px; height: 14px; border: 2px solid var(--cx-accent); border-radius: 50%; background: #fff; }
#cnr-root .cx-row.cx-color-row { justify-content: flex-start; gap: 10px; }
#cnr-root .cx-ui input[type="color"] { flex: none; width: 36px; height: 32px; padding: 2px; border: 1px solid var(--cx-line); border-radius: 9px; cursor: pointer; }
#cnr-root .cx-ui input[type="color"]::-webkit-color-swatch-wrapper { padding: 0; }
#cnr-root .cx-ui input[type="color"]::-webkit-color-swatch { border: 0; border-radius: 6px; }
#cnr-root .cx-ui input.cx-hex { width: 88px; font-size: 13px; font-variant-numeric: tabular-nums; }
#cnr-root .cx-row.cx-actions { flex-wrap: wrap; justify-content: flex-start; gap: 8px; }
#cnr-root .cx-swatches { display: flex; flex-wrap: wrap; gap: 10px; justify-content: flex-start; }
#cnr-root .cx-swatches button { width: 28px; height: 28px; border-radius: 50%; background: var(--swatch); border: 1px solid var(--cx-line); }
#cnr-root .cx-swatches button[aria-pressed="true"] { outline: 2px solid var(--cx-ink); outline-offset: 2px; }

/* ============================================================
   Drawers
   ============================================================ */
#cnr-root .cx-drawer { position: fixed; z-index: 2147483150; top: 0; bottom: 0; display: flex; flex-direction: column; gap: 10px; padding: max(12px, env(safe-area-inset-top)) 16px max(12px, env(safe-area-inset-bottom)); box-shadow: var(--cx-shadow); border: 0 solid var(--cx-line); visibility: hidden; pointer-events: none; transition: transform .22s ease, visibility 0s .22s; }
#cnr-root .cx-drawer.open { visibility: visible; pointer-events: auto; transform: none; transition: transform .22s ease, visibility 0s; }
#cnr-root #cnr-navigation, #cnr-root #cnr-downloads { left: 0; width: min(400px, 100%); border-right-width: 1px; transform: translateX(-103%); }
#cnr-root #cnr-typography-panel { right: 0; width: min(520px, 100%); border-left-width: 1px; transform: translateX(103%); }
#cnr-root #cnr-navigation.open, #cnr-root #cnr-downloads.open, #cnr-root #cnr-typography-panel.open { transform: none; }
#cnr-root .cx-drawer-header { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex: none; }
#cnr-root .cx-drawer-header h2 { font-size: 18px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#cnr-root #cnr-navigation .cx-drawer-header h2 { font-family: var(--font); }
#cnr-root .cx-drawer > input[type="search"] { width: 100%; flex: none; }

#cnr-root .cnr-nav-tabs { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 3px; flex: none; }
#cnr-root .cnr-nav-tabs button { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 7px 2px 6px; border-radius: 11px; color: var(--cx-ink-2); font-size: 11.5px; }
#cnr-root .cnr-nav-tabs button span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#cnr-root .cnr-nav-tabs button:hover { background: var(--cx-hover); }
#cnr-root .cnr-nav-tabs button.selected { background: var(--cx-active); color: var(--cx-ink); font-weight: 600; }
#cnr-root .cnr-nav-meta { color: var(--cx-ink-2); font-size: 12px; flex: none; }
#cnr-root .cnr-nav-add { flex: none; }
#cnr-root .cnr-nav-list { flex: 1; min-height: 0; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--cx-line) transparent; margin-inline: -8px; padding: 2px 8px 24px; }
#cnr-root .cnr-nav-list > h3 { margin: 16px 8px 4px; color: var(--cx-ink-2); font: 600 13px var(--font); }
#cnr-root .cnr-nav-row { position: relative; }
#cnr-root .cnr-nav-entry { display: flex; align-items: center; gap: 9px; width: 100%; padding: 10px 10px; border-radius: 10px; text-align: left; font: 14.5px/1.5 var(--font); }
#cnr-root .cnr-nav-entry > span:first-child { flex: 1; overflow-wrap: anywhere; }
#cnr-root .cnr-nav-entry:hover, #cnr-root .cnr-nav-quote:hover { background: var(--cx-hover); }
#cnr-root .cnr-nav-row.visited .cnr-nav-entry { color: var(--cx-ink-2); }
#cnr-root .cnr-nav-row.current .cnr-nav-entry { background: var(--cx-active); color: var(--cx-ink); font-weight: 700; box-shadow: inset 3px 0 0 var(--cx-accent); }
#cnr-root .cnr-chapter-mark { display: inline-flex; flex: none; color: var(--cx-accent); }
#cnr-root .cx-loaded { flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--cx-accent); opacity: .8; }
#cnr-root .cnr-saved-row { display: flex; flex-direction: column; gap: 4px; padding: 10px 0 12px; border-bottom: 1px solid var(--cx-line); }
#cnr-root .cnr-saved-row > small { padding: 0 34px 0 10px; color: var(--cx-ink-2); font-size: 12px; }
#cnr-root .cnr-saved-row > .cnr-nav-entry { padding: 4px 40px 4px 10px; font-weight: 650; }
#cnr-root .cnr-saved-row > p { padding: 2px 10px; white-space: pre-wrap; overflow-wrap: anywhere; font-size: 13.5px; }
#cnr-root .cnr-nav-quote { width: 100%; padding: 5px 10px; border-radius: 9px; text-align: left; font: 15px/1.7 var(--font); overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
#cnr-root .cnr-nav-quote mark { background: var(--cx-active); border-radius: 3px; box-shadow: 0 1.5px 0 var(--cx-accent); }
#cnr-root .cx-note-row .cnr-nav-quote { border-left: 3px solid var(--swatch); border-radius: 0 9px 9px 0; }
#cnr-root .cnr-annotation-actions { display: flex; justify-content: flex-end; gap: 4px; }
#cnr-root .cnr-nav-delete { position: absolute !important; right: 2px; top: 8px; }
#cnr-root .cnr-nav-entry.cx-history { flex-direction: column; align-items: stretch; gap: 4px; padding: 6px 40px 6px 10px; font-weight: 400; }
#cnr-root .cx-history strong { font-weight: 700; font-size: 15px; }
#cnr-root .cx-history span { color: var(--cx-ink-2); font-size: 13.5px; }
#cnr-root .cx-history i { display: block; height: 4px; border-radius: 4px; background: linear-gradient(to right, var(--cx-accent) var(--fill), var(--cx-line) var(--fill)); }
#cnr-root .cx-history small { color: var(--cx-ink-2); font: 11.5px var(--cx-ui-font); }
#cnr-root .cx-empty { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 44px 22px; color: var(--cx-ink-2); text-align: center; line-height: 1.65; }
#cnr-root .cnr-note-editor { display: flex; flex-direction: column; gap: 14px; padding-top: 4px; }
#cnr-root .cnr-note-editor blockquote { padding: 10px 14px; border-left: 3px solid var(--cx-accent); border-radius: 0 10px 10px 0; background: var(--cx-hover); font: 15px/1.75 var(--font); max-height: 30vh; overflow: auto; user-select: text; }

#cnr-root .cnr-settings-body { display: flex; flex: 1; min-height: 0; gap: 14px; }
#cnr-root .cnr-rail { display: flex; flex-direction: column; flex: none; width: 122px; min-height: 0; gap: 6px; transition: width .18s ease; }
#cnr-root .cnr-tabs { display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; overflow: auto; scrollbar-width: none; }
#cnr-root .cnr-rail-fold { flex: none; align-self: flex-start; display: grid; place-items: center; width: 38px; height: 34px; border-radius: 10px; color: var(--cx-ink-2); }
#cnr-root .cnr-rail-fold:hover { background: var(--cx-hover); color: var(--cx-ink); }
#cnr-root .cnr-rail-fold .cx-icon { width: 17px; height: 17px; transform: rotate(90deg); transition: transform .18s ease; }
#cnr-root .cnr-settings-body[data-rail="icons"] .cnr-rail { width: 46px; }
#cnr-root .cnr-settings-body[data-rail="icons"] .cnr-tabs button { justify-content: center; padding-inline: 0; height: 40px; }
#cnr-root .cnr-settings-body[data-rail="icons"] .cnr-tabs button span { display: none; }
#cnr-root .cnr-settings-body[data-rail="icons"] .cnr-rail-fold { align-self: center; }
#cnr-root .cnr-settings-body[data-rail="icons"] .cnr-rail-fold .cx-icon { transform: rotate(-90deg); }
#cnr-root .cnr-tabs button { display: flex; align-items: center; gap: 9px; flex: none; padding: 9px 9px; border-radius: 10px; color: var(--cx-ink-2); font-size: 12.5px; text-align: left; line-height: 1.3; }
#cnr-root .cnr-tabs button:hover { background: var(--cx-hover); color: var(--cx-ink); }
#cnr-root .cnr-tabs button[data-active="true"] { background: var(--cx-active); color: var(--cx-ink); font-weight: 650; }
#cnr-root .cnr-tabs .cx-icon { width: 18px; height: 18px; }
#cnr-root .cnr-settings-content { flex: 1; min-width: 0; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--cx-line) transparent; scrollbar-gutter: stable; padding: 0 6px 32px 14px; border-left: 1px solid var(--cx-line); }
#cnr-root .cx-page-title { display: none; }
#cnr-root .cx-searching .cx-page-title { display: block; margin: 4px 0 10px; color: var(--cx-ink-2); font-size: 12px; font-weight: 600; }
#cnr-root .cx-group { margin-bottom: 26px; }
#cnr-root .cx-group > :is(h3, summary) { font-size: 15px; font-weight: 700; padding-bottom: 4px; }
#cnr-root .cx-group > summary { list-style: none; display: flex; align-items: center; justify-content: space-between; padding-block: 6px; border-radius: 6px; }
#cnr-root .cx-group > summary::-webkit-details-marker { display: none; }
#cnr-root .cx-group > summary::after { content: ""; width: 7px; height: 7px; margin-right: 6px; border: solid var(--cx-ink-2); border-width: 0 2px 2px 0; transform: rotate(45deg) translate(-2px, -2px); }
#cnr-root .cx-group[open] > summary::after { transform: rotate(225deg); }
#cnr-root .cx-group-body > * + * { border-top: 1px solid color-mix(in srgb, var(--cx-ink) 8%, transparent); }
#cnr-root .cx-group-body > .cx-actions + .cx-actions { border-top: 0; padding-top: 0; }
#cnr-root .cx-group-reset { margin-top: 2px; }
/* Nothing to reset while every slider in the group is hidden. */
#cnr-root .cx-group:not([data-reset-keys]):not(:has(.cx-row:not([hidden]) input[type="range"])) > .cx-group-reset { display: none; }
#cnr-root .cnr-font-preview { justify-content: center; padding: 14px; border-radius: 12px; background: var(--bg); color: var(--fg); font: 22px/1.7 var(--font); text-align: center; border: 1px solid var(--cx-line); }
#cnr-root .cnr-keyrow, #cnr-root .cnr-shortcut-list > div { display: grid; grid-template-columns: minmax(0, 1fr) 74px 74px 28px; gap: 6px; align-items: center; padding: 6px 0; border-bottom: 1px solid color-mix(in srgb, var(--cx-ink) 8%, transparent); font-size: 13px; }
#cnr-root .cx-keyfield { padding: 6px 4px; border: 1px solid var(--cx-line); border-radius: 8px; font-size: 12px; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#cnr-root .cx-keyfield:focus { border-color: var(--cx-accent); background: var(--cx-active); }
#cnr-root .cnr-shortcut-list { margin-bottom: 10px; }

/* ============================================================
   Command search, help, empty page
   ============================================================ */
#cnr-root .cx-modal { position: fixed; z-index: 2147483300; top: 11vh; left: 50%; transform: translateX(-50%); width: min(580px, calc(100vw - 24px)); max-height: 76vh; display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--cx-line); border-radius: 18px; box-shadow: var(--cx-shadow), 0 0 0 100vmax rgba(0, 0, 0, .36); animation: cx-rise .14s ease-out; }
#cnr-root #cx-command > input { flex: none; width: 100%; padding: 17px 18px; border: 0; border-bottom: 1px solid var(--cx-line); border-radius: 0; background: transparent; font-size: 16px; outline: 0; }
#cnr-root .cx-command-list { overflow: auto; overscroll-behavior: contain; padding: 6px; }
#cnr-root .cx-command-list button { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; padding: 10px 12px; border-radius: 10px; text-align: left; }
#cnr-root .cx-command-list button:hover { background: var(--cx-hover); }
#cnr-root .cx-command-list button[aria-selected="true"] { background: var(--cx-active); }
#cnr-root .cx-command-list small { color: var(--cx-ink-2); }
#cnr-root #cx-help { width: min(820px, calc(100vw - 24px)); top: 8vh; max-height: 84vh; padding: 14px 20px 6px; }
#cnr-root .cx-help-body { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 10px 34px; overflow: auto; overscroll-behavior: contain; padding: 10px 0 16px; }
#cnr-root .cx-help-body dl { display: grid; grid-template-columns: minmax(96px, max-content) minmax(0, 1fr); align-content: start; gap: 8px 14px; font-size: 13px; }
#cnr-root .cx-help-body dt { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; justify-content: flex-start; }
#cnr-root .cx-help-body dl:last-child dt { font-weight: 650; }
#cnr-root .cx-help-body dd { align-self: center; }
#cnr-root .cx-load-error { position: fixed; z-index: 2147482800; top: 50%; left: 50%; transform: translate(-50%, -50%); width: min(440px, calc(100vw - 32px)); display: flex; flex-direction: column; gap: 10px; padding: 26px; border: 1px solid var(--cx-line); border-radius: 18px; box-shadow: var(--cx-shadow); text-align: center; }
#cnr-root .cx-load-error h2 { font-size: 18px; font-weight: 700; }
#cnr-root .cx-load-error small { color: var(--cx-ink-2); }
#cnr-root .cx-load-error .cx-chips { justify-content: center; margin-top: 8px; }

/* ============================================================
   Bilibili sync: panel, status and search results
   ============================================================ */
#cnr-root #cnr-bili-panel { right: 0; width: min(440px, 100%); border-left-width: 1px; animation: cx-slide .2s ease-out; }
@keyframes cx-slide { from { translate: 30px 0; opacity: 0; } to { translate: 0 0; opacity: 1; } }
#cnr-root .bs-top { flex: none; }
#cnr-root .bs-top > .cx-row { padding: 0; }
#cnr-root .bs-scroll { flex: 1; min-height: 0; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--cx-line) transparent; scrollbar-gutter: stable; margin-right: calc(-1 * var(--cx-gap, 0px)); padding: 0 0 24px 0; }
#cnr-root .bs-body > .cx-group { margin-bottom: 18px; }
#cnr-root .cx-row.bs-status { align-items: flex-start; justify-content: flex-start; gap: 11px; padding: 13px 14px; border-radius: 13px; background: var(--cx-hover); }
#cnr-root .bs-body > .bs-status { margin-bottom: 18px; }
#cnr-root .bs-status > i { flex: none; width: 10px; height: 10px; margin-top: 5px; border-radius: 50%; background: var(--cx-tone); }
#cnr-root .bs-status-text { display: flex; flex: 1; flex-direction: column; gap: 3px; }
#cnr-root .bs-status-text strong { font-size: 14px; font-weight: 700; }
#cnr-root .bs-status-text span { color: var(--cx-ink-2); font-size: 12.5px; line-height: 1.55; overflow-wrap: anywhere; }
#cnr-root .bs-status-text .cx-chips { margin-top: 7px; }
#cnr-root .cx-popover .bs-status { padding: 11px 12px; margin-block: 2px 6px; }
#cnr-root .bs-linked span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13.5px; }
#cnr-root .bs-tabs { display: flex; flex-direction: column; gap: 6px; }
#cnr-root .bs-tabs:empty { display: none; }
#cnr-root .cx-btn.cx-bs-tab { flex-direction: column; align-items: flex-start; gap: 1px; width: 100%; text-align: left; }
#cnr-root .cx-bs-tab span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#cnr-root .cx-bs-tab small { color: var(--cx-ink-2); font-size: 11.5px; }
#cnr-root .bs-field { display: flex; gap: 8px; }
#cnr-root .cx-ui .bs-field input { flex: 1 1 0; width: 0; }
#cnr-root .bs-field .cx-btn { flex: none; }
#cnr-root .cx-row [role="alert"]:empty { display: none; }
#cnr-root .cx-row [role="alert"] { color: color-mix(in srgb, #f0883e 80%, var(--fg)); }
#cnr-root .bs-transport { display: grid; grid-template-columns: 1fr 2fr 1fr; gap: 8px; }
#cnr-root .bs-nudge { display: grid; grid-template-columns: 1fr 76px 1fr; align-items: center; gap: 8px; }
#cnr-root .bs-nudge output { text-align: center; font-weight: 600; font-variant-numeric: tabular-nums; }
#cnr-root .bs-results { font-size: 13px; }
#cnr-root .bs-results:empty { display: none; }
#cnr-root .bs-results button { padding: 5px 10px; border: 1px solid var(--cx-line); border-radius: 9px; font-size: 12.5px; }
#cnr-root .bs-results button:hover { background: var(--cx-hover); }
#cnr-root .bs-result-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
#cnr-root .bs-result-list { display: flex; flex-direction: column; gap: 6px; max-height: min(300px, 40vh); overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; padding-right: 4px; }
#cnr-root .bs-results button.bs-result-card { display: block; flex: none; width: 100%; padding: 8px 10px; text-align: left; line-height: 1.5; }
#cnr-root .bs-result-meta { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 4px; color: var(--cx-ink-2); }
#cnr-root .bs-result-card mark { background: var(--cx-active); color: inherit; border-radius: 3px; }
#cnr-root .bs-result-context { margin: 0 0 4px; padding: 4px 8px; color: var(--cx-ink-2); font-size: 12px; }
#cnr-root #cnr-bili-report { font-size: 12.5px; overflow-wrap: anywhere; }
#cnr-root .bs-diag-row { display: grid; grid-template-columns: minmax(90px, 1fr) minmax(0, 1.5fr); gap: 8px; padding: 5px 0; border-bottom: 1px solid var(--cx-line); }
#cnr-root .bs-diag-row span:first-child { color: var(--cx-ink-2); }
#cnr-root .bs-log { max-height: 150px; margin-top: 8px; overflow: auto; color: var(--cx-ink-2); font-size: 11px; white-space: pre-wrap; }

/* ============================================================
   Selection toolbar and popups
   ============================================================ */
#cnr-root .cnr-selection-actions { flex-wrap: wrap; align-items: center; gap: 2px !important; max-width: calc(100vw - 16px); max-height: calc(100dvh - 16px); overflow: auto; padding: 5px !important; border: 1px solid var(--cx-line); border-radius: 14px; box-shadow: var(--cx-shadow), var(--cx-sheen); }
#cnr-root .cnr-selection-actions > button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 8px 10px; border-radius: 9px; font: 500 13px/1.4 var(--cx-ui-font); white-space: nowrap; }
#cnr-root .cnr-selection-actions > button:hover { background: var(--cx-hover); }
#cnr-root .cnr-selection-actions > button[data-cnr-action="Play from here"] { --cnr-action-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.7%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M8%205.5v13l11-6.5z%22%2F%3E%3C%2Fsvg%3E"); }
#cnr-root .cnr-selection-actions > button[data-cnr-action="Speak"] { --cnr-action-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.7%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%209.5h3.5L12%206v12l-4.5-3.5H4zM15.5%209a4%204%200%200%201%200%206M18%206.5a7.5%207.5%200%200%201%200%2011%22%2F%3E%3C%2Fsvg%3E"); }
#cnr-root .cnr-selection-actions > button::before { content: ""; display: inline-block; flex: none; width: 16px; height: 16px; background: currentColor; -webkit-mask: var(--cnr-action-icon) center / contain no-repeat; mask: var(--cnr-action-icon) center / contain no-repeat; }
#cnr-root #cnr-dictionary-popup, #cnr-root .cx-popup { font-family: var(--cx-ui-font); scrollbar-width: thin; overscroll-behavior: contain; max-height: min(70vh, calc(100dvh - 24px)) !important; border: 1px solid var(--cx-line); box-shadow: var(--cx-shadow); }
#cnr-root .cx-glass { color: var(--cx-ink) !important; border: 1px solid var(--cx-line) !important; box-shadow: var(--cx-shadow) !important; }
#cnr-root .cx-popup a, #cnr-root .cx-glass a { color: var(--cx-accent); text-decoration: underline; text-underline-offset: 2px; }
#cnr-root .cx-popup .cx-btn, #cnr-root .cx-glass .cx-btn { padding: 6px 12px; }
#cnr-root .cx-popup .cx-btn.cx-popup-close { float: right; width: 34px; height: 34px; padding: 0; border: 0; font-size: 22px; line-height: 1; }

/* ============================================================
   Reading surface additions
   ============================================================ */
#cnr-root #cnr-content { padding-top: 44px; padding-bottom: 132px; }
#cnr-root #cnr-content h2 { font-weight: 700; }
#cnr-root[data-indent="false"] #cnr-content p { text-indent: 0; }
#cnr-root[data-justify="true"][data-orientation="horizontal"][data-text-layout="classic"] #cnr-content p { text-align: justify; }
#cnr-root[data-focus="true"] #cnr-content p { transition: opacity .25s; }
#cnr-root[data-focus="true"] #cnr-content:has(.cnr-speaking) p:not(:has(.cnr-speaking)) { opacity: .3; }
#cnr-root #cnr-content .cnr-sentence.cnr-speaking .cnr-spoken-word { border-radius: 2px !important; padding-block: inherit; }
#cnr-root #cnr-content .cnr-sentence.cx-flash { animation: cx-flash 1.8s ease-out; }
@keyframes cx-flash { 0%, 35% { background-color: color-mix(in srgb, var(--cx-accent) 38%, transparent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--cx-accent) 38%, transparent); } 100% { background-color: transparent; box-shadow: 0 0 0 3px transparent; } }

/* Light themes: no black plates or halos behind dark text. */
#cnr-root#cnr-root[data-tone="light"] #cnr-content { text-shadow: var(--text-shadow), 0 0 4px color-mix(in srgb, var(--bg) calc(var(--text-glow, .5) * 100%), transparent), 0 0 12px color-mix(in srgb, var(--bg) calc(var(--text-glow, .5) * 100%), transparent); }
#cnr-root#cnr-root[data-tone="light"] #cnr-content .cnr-sentence { -webkit-text-stroke-color: var(--bg); }
#cnr-root#cnr-root[data-tone="light"][data-text-layout="classic"] #cnr-content .cnr-sentence.cnr-speaking { color: var(--fg) !important; background-color: color-mix(in srgb, var(--cursor-highlight-color) 20%, var(--bg)) !important; }
#cnr-root#cnr-root[data-tone="light"][data-text-layout="classic"] #cnr-content .cnr-sentence.cnr-speaking:hover { background-color: var(--cnr-hover-highlight-bg) !important; }
#cnr-root#cnr-root[data-tone="light"][data-text-layout="transcript"] #cnr-content .cnr-sentence.cnr-speaking { text-shadow: 0 0 10px var(--bg) !important; -webkit-text-stroke-color: var(--bg); }
#cnr-root[data-tone="light"]::before { background: color-mix(in srgb, var(--bg) calc(var(--overlay-alpha) * 100%), transparent); }
#cnr-root[data-tone="light"][data-overlay="panel"] #cnr-content { background: color-mix(in srgb, var(--bg) calc(var(--overlay-alpha) * 100%), transparent); }

/* Page curl: the edge under the mouse offers itself to be picked up. */
#cnr-root#cnr-root.cx-curl-grip :is(#cnr-content, #cnr-content *) { cursor: grab; }
#cnr-root#cnr-root.cx-curling, #cnr-root#cnr-root.cx-curling * { cursor: grabbing !important; user-select: none !important; }
#cnr-root #cnr-curl-grip { position: fixed; z-index: 4; width: 46px; height: 46px; pointer-events: none; filter: drop-shadow(0 -3px 5px rgba(0, 0, 0, .32)); animation: cx-peel .2s ease-out; }
#cnr-root #cnr-curl-grip::before { content: ""; position: absolute; inset: 0; background: linear-gradient(135deg, color-mix(in srgb, var(--fg) 4%, var(--bg)) 18%, color-mix(in srgb, var(--fg) 26%, var(--bg)) 50%); clip-path: polygon(0 0, 100% 0, 0 100%); border-radius: 12px 0 0 0; }
#cnr-root #cnr-curl-grip[data-side="left"]::before { background: linear-gradient(225deg, color-mix(in srgb, var(--fg) 4%, var(--bg)) 18%, color-mix(in srgb, var(--fg) 26%, var(--bg)) 50%); clip-path: polygon(0 0, 100% 0, 100% 100%); border-radius: 0 12px 0 0; }
#cnr-root #cnr-curl-grip[data-side="right"] { transform-origin: 100% 100%; }
#cnr-root #cnr-curl-grip[data-side="left"] { transform-origin: 0 100%; }
#cnr-root.cx-curling #cnr-curl-grip, #cnr-root:has(#cnr-curl-canvas) #cnr-curl-grip { display: none; }
@keyframes cx-peel { from { scale: .2; opacity: 0; } to { scale: 1; opacity: 1; } }

/* Chapter progress line: the ribbon's progress, while the bar is away. */
#cnr-root #cnr-chapter-meter { position: fixed; z-index: 90; left: 0; right: 0; bottom: 0; height: 3px; background: color-mix(in srgb, var(--fg) 12%, transparent); pointer-events: none; transition: opacity .22s ease; }
#cnr-root #cnr-chapter-meter i { display: block; width: 0; height: 100%; background: var(--cx-accent); opacity: .8; transition: width .25s ease; }
#cnr-root[data-orientation="vertical"] #cnr-chapter-meter i { margin-left: auto; }
#cnr-root[data-chrome="on"] #cnr-chapter-meter { opacity: 0; }
#cnr-root[data-progress-line="false"] #cnr-chapter-meter { display: none; }

/* Page navigator (paginated reading) */
#cnr-root #cnr-page-nav { position: fixed; z-index: 100; left: 50%; bottom: 10px; transform: translateX(-50%); display: flex; align-items: center; gap: 10px; padding: 2px 6px; border: 1px solid var(--cx-line); border-radius: 999px; color: var(--cx-ink-2); font: 12px var(--cx-ui-font); font-variant-numeric: tabular-nums; writing-mode: horizontal-tb; white-space: nowrap; transition: bottom .22s ease; }
#cnr-root #cnr-page-nav button { display: grid; place-items: center; box-sizing: border-box; min-width: 34px; height: 30px; margin: 0; padding: 0 8px; text-transform: none; border: 0; border-radius: 999px; background: transparent; color: inherit; font: 21px/1 var(--cx-ui-font); cursor: pointer; }
#cnr-root #cnr-page-nav button:hover { background: var(--cx-hover); color: var(--cx-ink); }
#cnr-root #cnr-page-nav button:disabled { opacity: .3; }
#cnr-root[data-chrome="on"] #cnr-page-nav { bottom: calc(var(--cx-player-h) + 18px); z-index: 2147482950; }
/* Pinned controls reserve their own space. */
#cnr-root#cnr-root[data-pinned="true"][data-navigation="continuous"][data-orientation="horizontal"] #cnr-content { padding-bottom: calc(var(--cx-player-h) + 52px); }
#cnr-root#cnr-root[data-pinned="true"][data-navigation="continuous"][data-orientation="vertical"] #cnr-content { padding-bottom: max(var(--vertical-bottom), calc(var(--cx-player-h) + 22px)) !important; }
#cnr-root#cnr-root[data-pinned="true"][data-navigation="paginated"] #cnr-content { bottom: max(var(--page-bottom), calc(var(--cx-player-h) + 58px)) !important; }

#cnr-root #cnr-clock[data-edge] { transition: margin .22s ease; writing-mode: horizontal-tb; }
#cnr-root[data-chrome="on"] #cnr-clock[data-edge="b"] { margin-bottom: calc(var(--cx-player-h) + 4px); }

/* ============================================================
   Panel material (translucent or solid, from the tokens above)
   ============================================================ */
#cnr-root :is(#cnr-player, #cx-mini, #cx-mini-back, #cnr-status, .cx-popover, .cnr-selection-actions, #cnr-page-nav) { background: var(--cx-panel); -webkit-backdrop-filter: var(--cx-blur); backdrop-filter: var(--cx-blur); }
#cnr-root :is(.cx-drawer, .cx-modal, .cx-load-error, #cnr-dictionary-popup, .cx-popup) { background: var(--cx-panel-dense); -webkit-backdrop-filter: var(--cx-blur); backdrop-filter: var(--cx-blur); }
#cnr-root .cx-glass { background: var(--cx-panel-dense) !important; -webkit-backdrop-filter: var(--cx-blur); backdrop-filter: var(--cx-blur); }
#cnr-root[data-panels="glass"] .cx-seg button[aria-pressed="true"] { background: color-mix(in srgb, var(--cx-raised) 80%, transparent); }

/* ============================================================
   Launch button (outside the reader)
   ============================================================ */
#cnr-launch { all: initial; position: fixed; z-index: 2147483000; right: 18px; bottom: 18px; display: inline-flex; align-items: center; gap: 10px; padding: 7px 18px 7px 7px; border: 1px solid rgba(255, 255, 255, .16); border-radius: 999px; background: #1d2023; color: #f1f0ec; box-shadow: 0 10px 30px rgba(0, 0, 0, .35); font: 600 14px/1.2 system-ui, -apple-system, "Segoe UI", sans-serif; cursor: pointer; }
#cnr-launch b { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: #b23a2b; color: #fff; font: 700 19px/1 "Noto Serif CJK TC", "Songti TC", serif; }
#cnr-launch span { all: unset; }
#cnr-launch:hover { background: #2a2e32; }
#cnr-launch:focus-visible { outline: 2px solid #7fb0ff; outline-offset: 3px; }

/* ============================================================
   Narrow windows and phones
   ============================================================ */
@media (max-width: 900px) {
    #cnr-root .cx-iconbtn.cx-wide-only { display: none; }
}
@media (max-width: 720px) {
    #cnr-root .cx-iconbtn { width: 44px; height: 44px; }
    #cnr-root .cx-iconbtn.cx-mini { width: 34px; height: 34px; }

    #cnr-root #cnr-player-dock { bottom: 0; width: 100%; }
    #cnr-root #cnr-player { padding: 9px 8px max(6px, env(safe-area-inset-bottom)); border-width: 1px 0 0; border-radius: 18px 18px 0 0; }
    #cnr-root .cx-bar { grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: "info tools" "transport transport"; row-gap: 2px; column-gap: 4px; }
    #cnr-root .cx-transport { justify-content: space-between; }
    #cnr-root .cx-btn.cx-chip.cx-speed { min-width: 52px; margin-right: 0; padding: 7px 8px; }
    #cnr-root .cx-iconbtn.cx-play { width: 54px; height: 54px; margin-inline: 0; }
    #cnr-root .cx-transport > .cx-iconbtn:last-child { margin-left: 0; }
    #cnr-root .cx-btn.cx-chip { padding: 8px 11px; }
    #cnr-root .cx-now { font-size: 21px; }
    #cnr-root[data-chrome="on"] #cnr-page-nav { bottom: calc(var(--cx-player-h) + 8px); }
    #cnr-root#cnr-root[data-pinned="true"][data-navigation="paginated"] #cnr-content { bottom: max(var(--page-bottom), calc(var(--cx-player-h) + 46px)) !important; }

    /* Drawers become bottom sheets. */
    #cnr-root .cx-drawer { top: auto; left: 0; right: 0; width: 100%; height: 86dvh; border-width: 1px 0 0; border-radius: 20px 20px 0 0; }
    #cnr-root #cnr-navigation, #cnr-root #cnr-downloads, #cnr-root #cnr-typography-panel { left: 0; right: 0; width: 100%; border-width: 1px 0 0; transform: translateY(103%); }
    #cnr-root #cnr-navigation.open, #cnr-root #cnr-downloads.open, #cnr-root #cnr-typography-panel.open { transform: none; }
    #cnr-root #cnr-bili-panel { width: 100%; border-width: 1px 0 0; }
    #cnr-root .cnr-settings-body { flex-direction: column; gap: 8px; }
    #cnr-root .cnr-rail { width: 100%; flex-direction: row; }
    #cnr-root .cnr-rail-fold { display: none; }
    #cnr-root .cnr-settings-body[data-rail="icons"] .cnr-rail { width: 100%; }
    #cnr-root .cnr-settings-body[data-rail="icons"] .cnr-tabs button span { display: inline; }
    #cnr-root .cnr-settings-body[data-rail="icons"] .cnr-tabs button { justify-content: flex-start; padding-inline: 9px; height: auto; }
    #cnr-root .cnr-tabs { flex-direction: row; width: 100%; overflow-x: auto; padding-bottom: 4px; }
    #cnr-root .cnr-tabs button { white-space: nowrap; }
    #cnr-root .cnr-settings-content { padding: 6px 2px 32px; border-left: 0; border-top: 1px solid var(--cx-line); }
    #cnr-root .cx-seg button { padding-block: 10px; }

    #cnr-root .cx-popover { left: 8px !important; right: 8px; top: auto !important; bottom: max(8px, env(safe-area-inset-bottom)); width: auto; max-width: none; max-height: 76dvh; }
    #cnr-root #cx-display { width: auto; }
    #cnr-root #cx-listen { width: auto; height: min(560px, 80dvh); max-height: 80dvh; }
    #cnr-root .cx-popover .cx-chips { max-width: none; }
    #cnr-root .cx-modal { top: 5vh; max-height: 86dvh; }
    #cnr-root .cx-ui input:where([type="search"], [type="text"], [type="url"], [type="number"]), #cnr-root .cx-ui textarea, #cnr-root .cx-ui select, #cnr-root #cx-command > input { font-size: 16px; }
}
@media (max-width: 420px) {
    #cnr-root .cx-themes { gap: 6px; }
    #cnr-root .cnr-keyrow, #cnr-root .cnr-shortcut-list > div { grid-template-columns: minmax(0, 1fr) 58px 58px 28px; }
}
@media (max-width: 370px) {
    #cnr-root .cx-transport .cx-iconbtn { width: 39px; }
    #cnr-root .cx-transport .cx-iconbtn.cx-play { width: 50px; height: 50px; }
    #cnr-root .cx-btn.cx-chip.cx-speed { min-width: 46px; padding-inline: 5px; font-size: 12px; }
    #cnr-root .cx-info > [data-nav-label] { display: none; }
}
@media (max-height: 520px) {
    #cnr-root #cnr-player { padding-block: 4px 3px; }
    #cnr-root .cx-ribbon-box { margin-bottom: 1px; }
    #cnr-root #cx-ribbon { height: 11px; }
    #cnr-root .cx-iconbtn.cx-play { width: 42px; height: 42px; }
    #cnr-root .cx-expanded { max-height: 24vh; }
    #cnr-root .cx-now { font-size: 18px; }
}
@media (prefers-reduced-motion: reduce) {
    #cnr-root .cx-ui, #cnr-root .cx-ui *, #cnr-root #cnr-page-nav, #cnr-root #cnr-clock, #cnr-root #cnr-chapter-meter, #cnr-root #cnr-chapter-meter i { transition: none !important; animation: none !important; }
}
@media print { #cnr-root .cx-ui { display: none !important; } }

/* ============================================================
   Selection toolbar: icons in three groups, the name shows on hover or focus
   ============================================================ */
#cnr-root .cnr-selection-actions.cnr-selection-actions { position: fixed; flex-wrap: nowrap !important; overflow: visible !important; gap: 0 !important; padding: 4px !important; border-radius: 13px !important; }
#cnr-root .cnr-selection-actions.cnr-selection-actions > button { width: 38px; height: 36px; min-width: 38px !important; padding: 0 !important; gap: 0 !important; font-size: 0 !important; line-height: 0 !important; border-radius: 9px !important; color: var(--cx-ink) !important; }
#cnr-root .cnr-selection-actions.cnr-selection-actions > button::before { width: 18px; height: 18px; }
#cnr-root .cnr-selection-actions.cnr-selection-actions > button::after { display: none !important; }
/* A hairline before each group: listen, mark, look up, copy. */
#cnr-root .cnr-selection-actions.cnr-selection-actions > button:is([data-cnr-action="Highlight"], [data-cnr-action="Lookup"], [data-cnr-action="Copy"]) { margin-left: 7px !important; }
#cnr-root .cnr-selection-actions.cnr-selection-actions > button:is([data-cnr-action="Highlight"], [data-cnr-action="Lookup"], [data-cnr-action="Copy"])::after { display: block !important; content: ""; position: absolute; left: -4px; top: 22%; height: 56%; width: 1px; background: var(--cx-line); pointer-events: none; }
#cnr-root .cnr-selection-actions.cnr-selection-actions > button:focus-visible { outline: 2px solid var(--cx-accent) !important; outline-offset: -2px; }
/* One shared label, drawn from the bar so the bar never has to grow or clip it. */
#cnr-root .cnr-selection-actions[data-tip]::after { content: attr(data-tip); position: absolute; left: var(--tip-x, 50%); bottom: calc(100% + 7px); transform: translateX(-50%); padding: 5px 10px; border-radius: 8px; background: var(--cx-panel-dense); color: var(--cx-ink); border: 1px solid var(--cx-line); font: 500 12px/1.3 var(--cx-ui-font); white-space: nowrap; pointer-events: none; box-shadow: var(--cx-shadow); }
#cnr-root .cnr-selection-actions.cnr-tip-below[data-tip]::after { bottom: auto; top: calc(100% + 7px); }
@media (pointer: coarse) { #cnr-root .cnr-selection-actions.cnr-selection-actions > button { width: 42px; height: 42px; min-width: 42px !important; } #cnr-root .cnr-selection-actions.cnr-selection-actions { flex-wrap: wrap !important; } }

/* "Icons and names": the same bar with the names written out. */
#cnr-root[data-selection-toolbar="labels"] .cnr-selection-actions.cnr-selection-actions { flex-wrap: wrap !important; }
#cnr-root[data-selection-toolbar="labels"] .cnr-selection-actions.cnr-selection-actions > button { width: auto; min-width: 0 !important; padding: 0 10px !important; gap: 6px !important; font-size: 13px !important; line-height: 1.4 !important; }
#cnr-root[data-selection-toolbar="labels"] .cnr-selection-actions[data-tip]::after { display: none; }

/* History is grouped by day. */
#cnr-root .cnr-nav-day { position: sticky; top: 0; z-index: 1; padding: 12px 10px 6px; font-size: 12.5px; font-weight: 650; color: var(--cx-ink-2); background: var(--cx-panel-dense, transparent); }

/* History by book: the open book's chapters sit under its card. */
#cnr-root .cx-chip.selected { background: var(--cx-accent-soft, #ffffff22); color: var(--cx-ink); box-shadow: inset 0 0 0 1px var(--cx-accent); }
#cnr-root .cnr-saved-row.cx-book.open { border-bottom-color: transparent; padding-bottom: 4px; }
#cnr-root .cx-book + .cx-chips { padding: 4px 10px 8px; }

#cnr-root .cx-history-hint { margin: 2px 10px 8px; font-size: 12.5px; line-height: 1.5; color: var(--cx-ink-2); }
#cnr-root .cx-rename { display: flex; gap: 8px; padding: 4px 10px 6px; align-items: center; flex-wrap: wrap; }
#cnr-root .cx-rename input { flex: 1 1 100%; min-width: 0; padding: 9px 12px; border-radius: 10px; border: 1px solid var(--cx-line); background: transparent; color: inherit; font: inherit; }
#cnr-root .cx-parts { margin-left: auto; padding-left: 8px; flex: none; font-size: 11.5px; color: var(--cx-ink-2); }
#cnr-root .cnr-saved-row.cx-book { position: relative; }
#cnr-root .cnr-saved-row.cx-book > .cnr-nav-delete { right: 10px; top: 12px; }

/* A book is a card; its chapters are plain rows inside it. */
#cnr-root .cx-book-card { margin: 0 10px 12px; border: 1px solid var(--cx-line); border-radius: 16px; background: var(--cx-surface); overflow: hidden; }
#cnr-root .cx-book-card.open { border-color: color-mix(in srgb, var(--cx-accent) 60%, var(--cx-line)); }
#cnr-root .cx-book-head { display: flex; flex-direction: row; align-items: flex-start; gap: 14px; width: 100%; padding: 14px 44px 14px 16px; position: relative; text-align: left; background: none; border: 0; color: inherit; font: inherit; cursor: pointer; }
#cnr-root .cx-book-head .cx-book-title { font-size: 18px; font-weight: 750; letter-spacing: .01em; }
#cnr-root .cx-book-head span { color: var(--cx-ink-2); font-size: 13.5px; }
#cnr-root .cx-book-head i { display: block; height: 4px; border-radius: 4px; background: linear-gradient(to right, var(--cx-accent) var(--fill), var(--cx-line) var(--fill)); }
#cnr-root .cx-book-head small { color: var(--cx-ink-2); font: 11.5px var(--cx-ui-font); }
#cnr-root .cx-book-chevron { position: absolute; right: 16px; top: 22px; width: 9px; height: 9px; border: solid var(--cx-ink-2); border-width: 0 2px 2px 0; transform: rotate(45deg); transition: transform .15s; }
#cnr-root .cx-book-card.open .cx-book-chevron { transform: rotate(-135deg); top: 26px; }
#cnr-root .cx-book-body { padding: 0 12px 12px; border-top: 1px solid var(--cx-line); }
#cnr-root .cx-book-body > .cx-chips { padding: 10px 0 8px; }
#cnr-root .cx-book-body .cx-rename { padding: 10px 0 4px; }
#cnr-root .cx-book-body .cx-history-hint { margin: 2px 0 8px; }
#cnr-root .cx-book-chapters { margin-top: 4px; padding-left: 10px; border-left: 3px solid var(--cx-line); }
#cnr-root .cx-book-chapters .cnr-saved-row { padding: 6px 0 8px; }
#cnr-root .cx-book-chapters .cx-history strong { font-size: 14px; font-weight: 600; }
#cnr-root .cx-book-pick { display: flex; flex-direction: column; gap: 2px; width: 100%; padding: 10px 12px; margin: 6px 0; text-align: left; border: 1px solid var(--cx-line); border-radius: 12px; background: var(--cx-surface); color: inherit; font: inherit; cursor: pointer; }
#cnr-root .cx-book-pick small { color: var(--cx-ink-2); font-size: 12px; }
#cnr-root .cx-book-words { display: flex; flex-direction: column; gap: 5px; min-width: 0; flex: 1; }
#cnr-root .cx-cover { flex: none; width: 58px; height: 80px; border-radius: 6px; overflow: hidden; background: var(--cx-line); box-shadow: 0 2px 8px rgba(0, 0, 0, .35); }
#cnr-root .cx-cover img { display: block; width: 100%; height: 100%; object-fit: cover; }
#cnr-root .cx-cover.blank { display: grid; place-items: center; background: var(--tile, var(--cx-line)); }
#cnr-root .cx-cover.blank b { font-size: 26px; font-weight: 700; color: rgba(255, 255, 255, .92); }
#cnr-root .cx-offline-range, #cnr-root .cx-export-range { align-items: center; padding: 8px 0 4px; }
#cnr-root .cx-offline-range input, #cnr-root .cx-export-range input { width: 64px; padding: 7px 8px; border-radius: 10px; border: 1px solid var(--cx-line); background: transparent; color: inherit; font: inherit; text-align: center; }
#cnr-root .cx-offline-parts { max-height: 42vh; overflow-y: auto; }
#cnr-root .cx-offline-row { display: flex; align-items: center; gap: 10px; padding: 8px 4px; font-size: 14px; border-bottom: 1px solid var(--cx-line); cursor: pointer; }
#cnr-root .cx-offline-row span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#cnr-root .cx-offline-row small { flex: none; color: var(--cx-ink-2); }
#cnr-root .cx-offline-error { color: #e0786c; }
#cnr-root .cx-offline-playing strong { color: var(--cx-accent); }
#cnr-root .cx-offline-card .cx-book-head, #cnr-root .cx-export-card .cx-book-head { cursor: default; }

/* Parts to download: a visible tick, and the chosen rows stand out */
#cnr-root .cx-offline-row input { appearance: none; -webkit-appearance: none; flex: none; width: 22px; height: 22px; margin: 0; border: 2px solid var(--cx-ink-2); border-radius: 6px; background: transparent; display: grid; place-items: center; cursor: pointer; }
#cnr-root .cx-offline-row input:checked { background: var(--cx-accent); border-color: var(--cx-accent); }
#cnr-root .cx-offline-row input:checked::after { content: ""; width: 5px; height: 10px; margin-top: -2px; border: solid #fff; border-width: 0 2px 2px 0; transform: rotate(45deg); }
#cnr-root .cx-offline-row input:disabled { opacity: .35; cursor: default; }
#cnr-root .cx-offline-row.picked { background: color-mix(in srgb, var(--cx-accent) 16%, transparent); border-radius: 8px; }
#cnr-root .cx-offline-row.picked span { font-weight: 700; }
#cnr-root .cx-offline-row.saved span { color: var(--cx-ink-2); }
#cnr-root .cx-offline-row input:focus-visible { outline: 2px solid var(--cx-accent); outline-offset: 2px; }

/* Which audio the sync is following: named once, on the status card */
#cnr-root .cx-row.bs-status { flex-wrap: wrap; }
#cnr-root .bs-now { flex: 0 0 100%; display: flex; flex-direction: column; gap: 2px; padding-bottom: 10px; margin-bottom: 4px; border-bottom: 1px solid var(--cx-line); }
#cnr-root .bs-now small { font-size: 12px; color: var(--cx-ink-2); }
#cnr-root .bs-now strong { font-size: 16px; font-weight: 700; line-height: 1.3; }
#cnr-root .bs-status[data-source="saved"] .bs-now > small:first-child { color: var(--cx-accent); }
#cnr-root .bs-tab[aria-current="true"] { border-color: var(--cx-accent); }
#cnr-root .cx-library-note { margin: 18px 0 6px; }
#cnr-root .cx-downloads-tabs { flex: none; width: 100%; }
#cnr-root .cx-downloads-tabs button { flex: 1; display: flex; align-items: center; justify-content: center; gap: 7px; height: 38px; padding-block: 0; white-space: nowrap; overflow: hidden; }
#cnr-root .cx-downloads-tabs .cx-icon { width: 17px; height: 17px; }
#cnr-root .bs-top .cx-source + .cx-source { margin-top: 12px; }

`;

    function openReader() {
        if (st.active) return;

        st.active = true;
        silenceSiteKeys();

        st.originals = {
            htmlBackground: document.documentElement.style.background,
            bodyBackground: document.body.style.background,
            overflow: document.documentElement.style.overflow,
            bodyDisplay: document.body.style.display
        };

        st.hidden = [];

        for (const node of [...document.body.children]) {
            if (node.id === "cnr-launch" || node.tagName === "SCRIPT" || node.tagName === "STYLE") continue;
            st.hidden.push({ node, display: node.style.display });
            node.style.display = "none";
        }

        document.getElementById("cnr-launch").style.display = "none";
        document.documentElement.classList.add("cx-reading");
        // A page without a viewport tag would lay the reader out at desktop width on phones.
        if (!document.querySelector('meta[name="viewport"]')) {
            const viewport = el("meta");
            viewport.id = "cx-viewport";
            viewport.name = "viewport";
            viewport.content = "width=device-width, initial-scale=1, viewport-fit=cover";
            document.head.append(viewport);
        }
        document.documentElement.style.overflow = "auto";
        document.body.style.display = "block";

        const root = el("div");
        root.id = "cnr-root";
        root.dataset.chrome = "on";
        st.root = root;

        const content = el("main");
        content.id = "cnr-content";
        st.content = content;

        const info = el("div");
        info.id = "cnr-status";
        info.className = "cx-ui";
        info.setAttribute("role", "status");
        st.status = info;
        info.style.visibility = "hidden";

        root.append(content, info);
        document.body.append(root);

        try {
            installChrome(root);
            navInstall(root);
            installSettings(root);
        } catch (error) {
            console.error("[Novel Reader] Interface initialization failed", error);
            closeReader();
            return;
        }

        annotationObserver?.disconnect();
        annotationObserver = new MutationObserver(scheduleAnnotationRefresh);
        annotationObserver.observe(st.content, { childList: true, subtree: true, characterData: true });

        applySettings();
        aiStart();

        requestAnimationFrame(() => {
            if (st.active && st.root === root) refreshReaderBackground();
        });

        installPointerBehaviour(root, content);
        const typePanel = root.querySelector("#cnr-typography-panel");

        st.scrollHandler = () => { if(cfg.orientation==='vertical' && content.scrollTop) content.scrollTop=0; autoLoad(); updateSceneProgress(); updateTranscript(); };

        content.addEventListener("scroll",st.scrollHandler,{passive:true});
        // One page per wheel gesture, including its inertial tail.
        let wheelX=0, wheelY=0, wheelLast=0, wheelFired=false;
        let touchStart=null, suppressClickUntil=0;
        const gestureAllowed=()=>st.active && st.content===content && cfg.navigation==='paginated' && !typePanel.classList.contains('open') && !st.root.querySelector('#cnr-bili-panel,#cnr-navigation.open,#cnr-dictionary-popup,.cx-popover,#cx-command,#cx-help');
        const threshold=()=>Math.max(25,Math.min(150,Number(cfg.gestureThreshold)||65));
        const hasSelection=()=>!!window.getSelection()?.toString();
        const horizontalDirection=dx=> (dx>0 ? 1 : -1)*(cfg.orientation==='vertical'?-1:1);
        let wheelTimer=0, wheelAxis=null;
        let lastMagnitude=0, tailUntil=0, tailSign=0;
        const activation=()=>Number(cfg.gestureActivation)||5;
        const commitAt=()=> (Number(cfg.gestureCommit)||50)/100;
        const releaseDelay=()=>Number(cfg.gestureRelease)||250;
        const travel=()=>Math.max(320,content.clientWidth*.75)*(Number(cfg.gestureResistance)||100)/100;
        const pageControls='button,input,select,textarea,a,.cx-ui,#cnr-page-nav,#cnr-dictionary-popup,.cnr-selection-actions';
        // Mouse and pen: pick a page up by either edge, or catch one that is falling.
        let pointerCurl=null;
        st.root.addEventListener('pointerdown',e=>{
            if(e.pointerType==='touch'||e.button!==0||!gestureAllowed()||!curlAvailable()||e.target.closest(pageControls))return;
            const grip=curlGripAt(e.clientX,e.clientY), falling=curlSettle;
            if(!grip&&!falling)return;
            clearTimeout(wheelTimer);wheelTimer=0;wheelX=wheelY=0;wheelAxis=null;wheelFired=false;wheelLast=0;tailUntil=0;
            const resume=falling?.commit;
            const caught=!!falling&&!!catchDrag();
            if(!grip&&!caught)return;
            pointerCurl={id:e.pointerId,x:e.clientX,y:e.clientY,grip,started:caught,caught,resume,moved:false};
            e.preventDefault();
            if(caught)st.root.setPointerCapture(e.pointerId);
        },true);
        st.root.addEventListener('pointermove',e=>{
            const p=pointerCurl;
            if(p?.id!==e.pointerId){
                if(e.pointerType!=='touch'&&!e.buttons)curlHover(gestureAllowed()&&!e.target.closest(pageControls)?curlGripAt(e.clientX,e.clientY):null);
                return;
            }
            const dx=e.clientX-p.x,dy=e.clientY-p.y;
            // A small wobble during a click is not a drag.
            if(!p.moved&&Math.hypot(dx,dy)<11)return;
            p.moved=true;
            if(!p.started){
                p.started=true;st.root.setPointerCapture(e.pointerId);
                // Beyond the loaded text there is no page to show yet: turn on release instead.
                p.boundary=!beginDrag(p.grip.delta,p.y);
                getSelection()?.removeAllRanges();
            }
            e.preventDefault();p.dx=dx;
            if(!p.boundary)moveDrag(dx,dy);
        },true);
        const releasePointer=(e,cancelled)=>{
            if(pointerCurl?.id!==e.pointerId)return;
            const p=pointerCurl;pointerCurl=null;
            if(!p.started)return;
            // A click on a page that is still turning leaves it to finish; the click then acts as usual.
            if(p.caught&&!p.moved){finishDrag(p.resume);return;}
            suppressClickUntil=performance.now()+350;
            if(p.boundary){if(!cancelled&&-p.dx*p.grip.side>=travel()*commitAt()*.5)void turnPage(p.grip.delta);return;}
            finishDrag(!cancelled&&curlWouldCommit());
        };
        st.root.addEventListener('pointerup',e=>releasePointer(e,false),true);
        st.root.addEventListener('pointercancel',e=>releasePointer(e,true),true);
        st.root.addEventListener('lostpointercapture',e=>releasePointer(e,true));
        st.root.addEventListener('pointerleave',()=>curlHover(null));

        st.root.addEventListener('wheel',event=>{
            if(event.ctrlKey || event.metaKey || pointerCurl) return;
            if(cfg.navigation!=='paginated') {
                if(cfg.orientation==='vertical' && content.contains(event.target)){
                    event.preventDefault();content.scrollLeft+=(Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:-event.deltaY)*(event.deltaMode===1?16:event.deltaMode===2?innerWidth:1);
                }return;
            }
            if(!gestureAllowed() || !cfg.wheelPageSwipe || event.altKey || hasSelection() || event.target.closest?.('button,input,select,textarea,a,[contenteditable],.cx-ui,#cnr-page-nav'))return;
            event.preventDefault();
            const now=performance.now(), scale=event.deltaMode===1?16:event.deltaMode===2?innerWidth:1;
            const dx=event.deltaX*scale,dy=event.deltaY*scale, mag=Math.max(Math.abs(dx),Math.abs(dy));
            if(!mag)return;
            const holding=curlActiveDrag;
            if(!holding() && now<tailUntil && Math.sign(dx||dy)===tailSign && mag<=lastMagnitude*1.15+1){lastMagnitude=mag;return;}
            if(now-wheelLast>releaseDelay() || (!holding()&&wheelFired&&mag>lastMagnitude*1.6+3)){
                wheelX=wheelY=0;wheelFired=false;wheelAxis=null;
            }
            wheelLast=now;lastMagnitude=mag;
            if(wheelFired)return;
            wheelX+=dx;wheelY+=dy;
            if(!holding() && Math.max(Math.abs(wheelX),Math.abs(wheelY))>=activation()){
                if(Math.abs(wheelX)>=Math.abs(wheelY)*.85)wheelAxis='x';
                else if(Math.abs(wheelY)>Math.abs(wheelX)*1.35)wheelAxis='y';
            }
            if(holding())wheelAxis='x';
            clearTimeout(wheelTimer);
            wheelTimer=setTimeout(()=>{
                const x=wheelX,y=wheelY,axis=wheelAxis;
                wheelX=wheelY=0;wheelAxis=null;wheelFired=false;wheelLast=0;
                tailUntil=performance.now()+120;tailSign=Math.sign(axis==='x'?x:y);
                if(holding())finishDrag(holding().p>=commitAt());
                else if(axis==='x'&&Math.abs(x)>=activation()+travel()*commitAt())void turnPage(horizontalDirection(x));
            },releaseDelay());
            if(!wheelAxis)return;
            if(wheelAxis==='x'&&event.deltaMode===0){
                if(!holding()&&Math.abs(wheelX)>=activation()){interruptSettle();beginDrag(horizontalDirection(wheelX));}
                const turn=holding();if(turn){const sign=turn.delta*(cfg.orientation==='vertical'?-1:1);seekDrag((wheelX*sign-activation())/travel());}
                return;
            }
            const amount=wheelAxis==='x'?wheelX:wheelY;
            if(Math.abs(amount)<threshold())return;
            interruptSettle();wheelFired=true;void turnPage(wheelAxis==='x'?horizontalDirection(amount):Math.sign(amount));
        },{passive:false});
        content.addEventListener('touchstart',event=>{
            touchStart=null;
            if(!gestureAllowed() || !cfg.touchPageSwipe || event.touches.length!==1 || hasSelection()) return;
            const t=event.touches[0];
            touchStart={id:t.identifier,x:t.clientX,y:t.clientY,time:performance.now()};
            // A finger on a falling page catches it.
            const falling=curlSettle;
            if(falling&&catchDrag()){touchStart.caught=true;touchStart.resume=falling.commit;}
            else interruptSettle();
        },{passive:true});
        content.addEventListener('touchmove',event=>{
            if(event.touches.length!==1){touchStart=null;finishDrag(false);return;}
            if(!touchStart)return;
            const t=event.touches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;
            if(Math.hypot(dx,dy)>11)touchStart.moved=true;
            if(!curlActiveDrag()&&!touchStart.tried&&Math.abs(dx)>Math.max(8,activation())&&Math.abs(dx)>Math.abs(dy)*.85){
                touchStart.tried=true;
                beginDrag(horizontalDirection(-dx),touchStart.y);
            }
            if(curlActiveDrag()){if(event.cancelable)event.preventDefault();moveDrag(dx,dy);}
        },{passive:false});
        content.addEventListener('touchcancel',()=>{touchStart=null;finishDrag(false);},{passive:true});
        content.addEventListener('touchend',event=>{
            const start=touchStart;touchStart=null;
            if(curlActiveDrag()){
                if(start?.caught&&!start.moved){finishDrag(start.resume);return;}
                if(event.cancelable)event.preventDefault();suppressClickUntil=performance.now()+350;finishDrag(curlWouldCommit());return;
            }
            if(!start||!gestureAllowed()||event.touches.length||hasSelection())return;
            const t=[...event.changedTouches].find(t=>t.identifier===start.id);if(!t)return;
            const dx=t.clientX-start.x,dy=t.clientY-start.y;if(Math.abs(dx)<threshold()||Math.abs(dx)<Math.abs(dy)*1.25)return;
            if(event.cancelable)event.preventDefault();suppressClickUntil=performance.now()+350;void turnPage(horizontalDirection(-dx));
        },{passive:false});

        content.addEventListener('click',event=>{
            if(performance.now()<suppressClickUntil){event.preventDefault();event.stopImmediatePropagation();}
        },true);
        addEventListener(
            "scroll",
            st.scrollHandler,
            { passive: true }
        );

        st.index = 0;
        st.queue = [];
        st.repeatDone = 0;

        startFeatures(content);
        loadInitialChapter(root);
        showChrome(6000);
    }

    async function loadInitialChapter(root) {
        const currentUrl = urlOf(location.href, location.href);
        let url = currentUrl, initial = true;
        root.querySelector(".cx-load-error")?.remove();

        if (location.hostname.endsWith("novel543.com") && location.pathname.endsWith("/dir")) {
            const chapterLinks = [...document.querySelectorAll("a[href]")].filter(a => {
                const link = urlOf(a.getAttribute("href"), currentUrl);
                return validChapter(link) && /^第\s*\d+\s*章/.test(clean(a.textContent));
            });
            const firstChapter = chapterLinks.find(a => /^第\s*1\s*章/.test(clean(a.textContent)));
            if (!firstChapter) return showLoadError("No chapter links found in directory");
            url = urlOf(firstChapter.getAttribute("href"), currentUrl);
            initial = false;
        }

        const loaded = await loadChapter(url, initial);
        if (st.root !== root) return;
        if (!loaded && !st.count) return showLoadError(ui.loadError);
        restoreProgress();
    }

    // An empty reader explains what happened and what to do next.
    function showLoadError(reason) {
        if (!st.content) return;
        const box = el("div");
        box.className = "cx-ui cx-load-error";
        box.append(
            el("h2", nt("No chapter text on this page", "此頁面沒有章節內文")),
            el("p", nt("Open a chapter page, or pick a chapter from the contents.", "請開啟章節頁面，或從目錄選擇章節。")));
        if (reason) box.append(el("small", uiTranslate(reason)));
        const actions = el("div");
        actions.className = "cx-chips";
        textButton(actions, nt("Try again", "重試"), () => loadInitialChapter(st.root), "primary");
        textButton(actions, nt("Open contents", "開啟目錄"), () => navOpen("toc", true));
        textButton(actions, nt("Close reader", "關閉閱讀器"), closeReader);
        box.append(actions);
        st.root.append(box);
        if (st.status) st.status.style.visibility = "hidden";
    }

    // =====================================
    // Launch button
    // =====================================

    const launch = el("button");
    launch.type = "button";
    launch.id = "cnr-launch";
    launch.title = "Open Novel Reader";
    launch.append(Object.assign(el("b", "讀"), { ariaHidden: "true" }), el("span", "Novel Reader"));
    launch.onclick = openReader;
    document.body.append(launch);

    const stylesheet = el("style");
    stylesheet.id = "cnr-appearance-styles";
    stylesheet.textContent = CX_CSS;
    document.head.append(stylesheet);

    // =====================================
    // Keyboard shortcuts
    // =====================================

    // [id, English label, default keys, Chinese label]
    const shortcutDefinitions = [
        ['previous','Previous sentence',['arrowleft'],'上一句'], ['next','Next sentence',['arrowright'],'下一句'],
        ['pagePrevious','Previous page / screen',['pageup','shift+arrowleft'],'上一頁'], ['pageNext','Next page / screen',['pagedown','shift+arrowright'],'下一頁'],
        ['play','Play / pause narration',['space','k'],'播放／暫停'], ['clock','Show / hide clock',['h'],'顯示／隱藏時鐘'],
        ['settings','Open / close settings',['t'],'開啟／關閉設定'], ['orientation','Switch orientation',['o'],'切換方向'],
        ['pagination','Switch reading mode',['p'],'切換閱讀模式'], ['slower','Decrease narration speed',['['],'減速'], ['faster','Increase narration speed',[']'],'加速'],
        ['returnPlayback','Return to playback',['r'],'回到朗讀位置'], ['audioNavigator','Bilibili sync panel',['shift+a'],'Bilibili 同步面板'], ['audioSource','Switch audio source',['a'],'切換音訊來源'], ['annotations','Open notes',['n'],'開啟批註'], ['toc','Table of contents',['c'],'目錄'], ['bookmark','Toggle bookmark',['b'],'切換書籤'], ['bookmarks','Open bookmarks',['shift+b'],'開啟書籤'], ['fullscreen','Toggle fullscreen',['f'],'全螢幕'],
        ['chapterPrevious','Previous chapter',['j'],'上一章'], ['chapterNext','Next chapter',['l'],'下一章'],
        ['replay','Replay sentence',['s'],'重播本句'], ['mute','Mute / unmute',['m'],'靜音'],
        ['find','Search in text',['/'],'搜尋內文'], ['display','Display options',['d'],'顯示選項'],
        ['controls','Show / hide controls',['u'],'顯示／隱藏控制列'], ['expand','Sentence panel',['e'],'句子面板'],
        ['autoscroll','Hands-free reading',['g'],'自動閱讀'], ['sleep','Sleep timer',['z'],'睡眠定時'], ['history','Reading history',['shift+h'],'閱讀紀錄'],
        ['command','Find an action',[';'],'尋找功能'], ['help','Shortcuts and gestures',['shift+?','?'],'快捷鍵說明'],
        ['close','Close panel / reader',['escape'],'關閉面板／閱讀器']
    ];
    function bindingsFor(id) {
        const custom=cfg.shortcutBindings?.[id];
        if (Array.isArray(custom)) return custom.filter(x=>typeof x==='string');
        // A key the user assigned elsewhere is no longer a default for this action.
        const taken=new Set(Object.values(cfg.shortcutBindings||{}).flat());
        return shortcutDefinitions.find(d=>d[0]===id)[2].filter(k=>!taken.has(k));
    }
    function shortcutKey(e) {
        if(e.ctrlKey||e.metaKey||e.altKey||['Shift','Control','Alt','Meta','Dead','Unidentified'].includes(e.key))return null;
        const k=e.key===' '?'space':e.key.toLowerCase();
        return (e.shiftKey?'shift+':'')+k;
    }
    function prettyKey(key) {
        if (key === 'shift+?') return '?';
        const names = { arrowleft:'←', arrowright:'→', arrowup:'↑', arrowdown:'↓', pageup:'PgUp', pagedown:'PgDn', space:'Space', escape:'Esc', shift:'Shift' };
        return key.split('+').map(x => names[x] || x.toUpperCase()).join(' + ');
    }

    let pinchTimer=0, pinchSize=null, pinchAnchor=null;
    window.addEventListener('wheel',e=>{
        if(!st.active||!document.fullscreenElement||!cfg.fullscreenPinch||!e.ctrlKey||e.metaKey||!st.root?.contains(e.target)||e.target.closest?.('.cx-ui,input,textarea,select'))return;
        e.preventDefault();e.stopImmediatePropagation();
        if(pinchSize===null){pinchSize=Number(cfg.size);pinchAnchor=readingAnchor();}
        pinchSize=Math.max(14,Math.min(56,pinchSize*Math.exp(-e.deltaY*(e.deltaMode===1?16:1)*.008)));
        st.root.style.setProperty('--size',Math.round(pinchSize)+'px');
        clearTimeout(pinchTimer);pinchTimer=setTimeout(()=>{const size=Math.round(pinchSize),anchor=pinchAnchor;pinchSize=null;pinchAnchor=null;if(!st.active)return;cfg.size=size;applySettings();if(anchor?.isConnected)scrollToSentence(anchor,'instant');},140);
    },{capture:true,passive:false});

    function keyboardPage(delta) {
        if (cfg.navigation === 'paginated') return turnPage(delta);
        if (cfg.orientation === 'vertical') {
            st.content.scrollBy({left:-delta*st.content.clientWidth*.9,behavior:'smooth'});
        } else window.scrollBy({top:delta*innerHeight*.9,behavior:'smooth'});
    }

    // Closes the topmost open layer. With nothing open, closes the reader.
    function closeTopLayer() {
        const root = st.root;
        if (curlActiveDrag()) return finishDrag(false);
        const modal = root.querySelector('#cx-command,#cx-help');
        if (modal) return modal.remove();
        if (root.querySelector('.cx-popover')) return closePopover();
        if (ui.anchorArmed) return bsDisarm();
        const bili = root.querySelector('#cnr-bili-panel');
        if (bili) return bili.remove();
        for (const id of ['#cnr-navigation', '#cnr-typography-panel']) {
            const panel = root.querySelector(id + '.open');
            if (panel) return panel.classList.remove('open');
        }
        if (auto.on) return stopAutoScroll();
        if (Date.now() - ui.exitArmed > 3000) {
            ui.exitArmed = Date.now();
            return offerAction(nt('Press Esc again to close the reader', '再按一次 Esc 關閉閱讀器'), nt('Close now', '立即關閉'), closeReader);
        }
        closeReader();
    }

    function shortcutAction(id) {
        const actions = {
            returnPlayback: returnToPlayback,
            audioNavigator: () => { if (!bsOn) bsToggle(); bsPanel(); },
            audioSource: bsToggle,
            previous: previousSentence,
            next: nextSentence,
            pagePrevious: () => keyboardPage(-1),
            pageNext: () => keyboardPage(1),
            play,
            clock: () => { cfg.showClock = !cfg.showClock; applySettings(); },
            settings: toggleSettings,
            toc: () => navOpen('toc'),
            bookmark: () => navToggleMark(),
            annotations: () => navOpen('annotations'),
            bookmarks: () => navOpen('marks'),
            history: () => navOpen('recent'),
            find: () => navOpen('search', true),
            orientation: () => switchOrientation(cfg.orientation === 'vertical' ? 'horizontal' : 'vertical'),
            pagination: () => switchNavigation(cfg.navigation === 'paginated' ? 'continuous' : 'paginated'),
            slower: () => { setSpeed(Number(cfg.speed) - 0.1); setStatus(nt('Speed ', '速度 ') + formatSpeed()); },
            faster: () => { setSpeed(Number(cfg.speed) + 0.1); setStatus(nt('Speed ', '速度 ') + formatSpeed()); },
            chapterPrevious: () => goChapter(-1),
            chapterNext: () => goChapter(1),
            replay: replaySentence,
            mute: () => { cfg.muted = !cfg.muted; applySettings(); setStatus(cfg.muted ? nt('Muted', '已靜音') : nt('Sound on', '已取消靜音')); },
            display: () => { showChrome(); displayMenu(ui.refs.display); },
            controls: toggleChrome,
            expand: toggleExpanded,
            autoscroll: toggleAutoScroll,
            sleep: () => { showChrome(); sleepMenu(ui.refs.listening); },
            command: openCommands,
            help: openHelp,
            fullscreen: toggleFullscreen,
            close: closeTopLayer
        };
        return actions[id];
    }

    // Compatibility with the Novel543 companion's navigation events.
    window.addEventListener('cnr-navigation', event => {
        if (!st.active) return;
        if (event.detail === 'previous') previousSentence();
        else if (event.detail === 'next') nextSentence();
    });

    // The website's own keyboard shortcuts (many novel sites turn the arrow keys into "next chapter") must not run
    // while the reader owns a key: its key-up and key-press are swallowed, and its page-level handlers are set aside.
    const ownedKeys = new Set();
    for (const type of ['keyup', 'keypress']) {
        window.addEventListener(type, event => {
            if (!st.active || !ownedKeys.has(event.code)) return;
            event.stopImmediatePropagation();
            if (type === 'keyup') ownedKeys.delete(event.code);
        }, true);
    }
    const siteKeyHandlers = [];
    function silenceSiteKeys() {
        if (siteKeyHandlers.length) return;
        for (const target of [window, document, document.documentElement, document.body]) {
            for (const name of ['onkeydown', 'onkeyup', 'onkeypress']) {
                try { if (typeof target[name] === 'function') { siteKeyHandlers.push([target, name, target[name]]); target[name] = null; } } catch { }
            }
        }
    }
    function restoreSiteKeys() {
        for (const [target, name, handler] of siteKeyHandlers.splice(0)) { try { if (!target[name]) target[name] = handler; } catch { } }
        ownedKeys.clear();
    }

    window.addEventListener('keydown', event => {
        if (!st.active || event.isComposing) return;
        // A website that already claimed an arrow or page key must not stop the reader from using it.
        if (event.defaultPrevented && !/^(Arrow|Page|Home$|End$| $)/.test(event.key)) return;
        if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') {
            event.preventDefault(); event.stopImmediatePropagation(); openCommands(); return;
        }
        if (event.ctrlKey || event.altKey || event.metaKey) return;
        const target = event.target instanceof Element ? event.target : null;
        // Controls that consume keys themselves.
        if (target?.closest('[data-cx-keys]')) return;
        if (target?.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])')) {
            // Escape still closes the panel that holds the field.
            if (event.key !== 'Escape') return;
            event.preventDefault(); event.stopImmediatePropagation(); target.blur(); closeTopLayer(); return;
        }
        let binding=shortcutKey(event);
        if(cfg.reverseVerticalArrows && cfg.orientation==='vertical' && /^(shift\+)?arrow(left|right)$/.test(binding||''))binding=binding.replace(/left|right/,x=>x==='left'?'right':'left');
        const key = shortcutDefinitions.find(d=>bindingsFor(d[0]).includes(binding))?.[0];
        if(!key)return;
        // A button focused by keyboard keeps Space and Enter; one clicked with the
        // pointer does not, so Space keeps playing and pausing after a click.
        if (event.code === 'Space' && target?.closest('button,summary,a') && target.matches(':focus-visible')) return;
        const root = st.root;
        const panelOpen = root.querySelector('#cnr-typography-panel.open');
        if (panelOpen && !['close','settings','play','slower','faster','mute','command','help'].includes(key)) return;
        if (root.querySelector('#cx-command,#cx-help') && !['close','command','help'].includes(key)) return;
        const action = shortcutAction(key);
        if (!action) return;
        event.preventDefault(); event.stopImmediatePropagation();
        ownedKeys.add(event.code);
        if (event.repeat && !['previous','next','pagePrevious','pageNext','slower','faster'].includes(key)) return;
        if (['returnPlayback','previous','next','pagePrevious','pageNext'].includes(key)) holdAutoScroll();
        action();
    }, true);

    // Audio durations are measured at normal speed, separately for each voice/engine.
    const etaSamples = new Map();
    const etaKey = () => cfg.ttsEngine + ':' + cfg.voice;
    const etaChars = text => Math.max(1, Array.from(cleanTTSText(text).replace(/\s/g,'')).length);
    function chapterETA() {
        const item = st.queue[st.index];
        if (!item) return '—';
        const chapter = item.element.closest('.cnr-chapter');
        const speed = Math.max(.1,Number(cfg.speed)||1);
        const sample = etaSamples.get(etaKey());
        const cps = sample?.chars ? sample.chars/sample.seconds : 4.5;
        let seconds=0, count=0;
        for(let i=st.index;i<st.queue.length;i++) {
            const entry=st.queue[i];
            if(entry.element.closest('.cnr-chapter')!==chapter) break;
            seconds += i===st.index && st.audioReady && Number.isFinite(st.audio.duration) && st.audio.duration>0
                ? Math.max(0,st.audio.duration-st.audio.currentTime)/speed
                : etaChars(entry.text)/cps/speed;
            count++;
        }
        seconds += Math.max(0,count-1)*Math.max(0,Math.min(1500,Number(cfg.gap)||0))/1000;
        const mins=Math.ceil(seconds/60);
        return mins>=60 ? `~${Math.floor(mins/60)}h ${mins%60}m left` : `~${mins}m left`;
    }
    // =====================================
    // Bilibili sync: the part that runs on the video tab.
    // It reads the subtitles, reports the player's position and carries out
    // the reader's commands.
    // =====================================

    function biliBridge() {
        const SEEN = BS + "-seen", OWNER = BS + "-owner", TARGET = BS + "-target", TRACK = BS + "-track";
        const me = Math.random().toString(36).slice(2, 10);
        let enabled = true, key = "", cues = [], epoch = 0, busy = false, error = "", last = "", lastSent = 0;
        let seekAck = 0, commandStatus = "", stage = "Waiting", retryAt = 0;
        let mismatches = 0, published = false, announced = 0, standby = false, flip = 0, fresh = true;
        let strikes = 0, shownBefore = "", quietUntil = 0, badLoads = 0, live = false, liveCues = [];

        const b = document.createElement("button");
        b.type = "button";
        b.id = "cnr-sync-badge";
        b.style.cssText = "position:fixed;right:20px;bottom:90px;z-index:2147483646;max-width:min(320px,calc(100vw - 40px));" +
            "background:rgba(22,24,30,.68);backdrop-filter:blur(20px) saturate(150%);-webkit-backdrop-filter:blur(20px) saturate(150%);" +
            "color:#fff;border:1px solid rgba(255,255,255,.22);border-radius:18px;padding:10px 16px;" +
            "font:13px/1.45 system-ui,sans-serif;text-align:left;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.35)";
        const label = text => { if (b.textContent !== text) b.textContent = text; };
        label("Novel Sync: loading…");
        document.body.append(b);

        const get = async url => {
            const u = new URL(url); const name = u.hostname + u.pathname; stage = name;
            let nativeError = "";
            try {
                const r = await fetch(url, { credentials: u.hostname === "api.bilibili.com" ? "include" : "omit", signal: AbortSignal.timeout(10000) });
                if (!r.ok) throw Error("HTTP " + r.status);
                return await r.json();
            } catch (e) { nativeError = e.message; }
            return new Promise((resolve, reject) => GM_xmlhttpRequest({
                method: "GET", url, timeout: 15000, headers: { Referer: "https://www.bilibili.com/" }, anonymous: u.hostname !== "api.bilibili.com",
                onload: r => { try { if (r.status !== 200) throw Error("HTTP " + r.status); resolve(JSON.parse(r.responseText)); } catch (e) { reject(Error(name + ": " + e.message)); } },
                onerror: r => reject(Error(name + ": GM network error (" + (r.status || 0) + "); fetch: " + nativeError)),
                ontimeout: () => reject(Error(name + ": timeout"))
            }));
        };

        const video = () => document.querySelector("video");
        const videoKey = () => {
            const bv = location.pathname.match(/BV[\w]+/)?.[0];
            return bv ? bv + ":" + Number(new URLSearchParams(location.search).get("p") || 1) : "";
        };
        const openTabs = () => GM_getValue(SEEN, null) || {};

        // Tells the reader which videos are open, so one can be picked there.
        function announce(v) {
            const now = Date.now();
            if (now - announced < 2000) return;
            announced = now;
            const map = { ...openTabs() };
            for (const [id, tab] of Object.entries(map)) if (now - tab.stamp > 90000) delete map[id];
            map[me] = { key, title: document.title.replace(/_哔哩哔哩.*$/, "").trim(), playing: !!v && !v.paused, stamp: now };
            GM_setValue(SEEN, map);
        }

        // Only one tab reports at a time, so two copies of a video cannot fight.
        // A playing tab takes over from a paused one.
        function claim(force) {
            const owner = GM_getValue(OWNER, null), v = video(), playing = !!v && !v.paused, now = Date.now();
            const target = GM_getValue(TARGET, "");
            const mine = owner?.id === me;
            if (!force && !mine && owner && now - owner.stamp < 8000 &&
                !(playing && !owner.playing) && !(target && owner.key !== target)) return false;
            if (!mine) { published = false; last = ""; }
            if (!mine || owner.playing !== playing || owner.key !== key || now - owner.stamp > 2000) {
                GM_setValue(OWNER, { id: me, key, playing, stamp: now });
            }
            return true;
        }

        function release() {
            if (GM_getValue(OWNER, null)?.id === me) GM_setValue(OWNER, null);
            const map = { ...openTabs() };
            delete map[me];
            GM_setValue(SEEN, map);
        }

        function report(extra) {
            const v = video();
            GM_setValue(BS, { key, tab: me, player: !!v, paused: v?.paused, stage, commandStatus, seekAck, stamp: Date.now(), ...extra });
        }

        async function loadSubtitles(bv, part) {
            busy = true;
            const e = epoch;
            report({ total: 0, error: "Loading subtitles" });
            try {
                const info = await get("https://api.bilibili.com/x/web-interface/view?bvid=" + bv);
                if (info.code !== 0) throw Error("Video API " + info.code + ": " + info.message);
                const cid = info.data?.pages?.[part - 1]?.cid || info.data?.cid;
                if (!cid) throw Error("Video CID unavailable");
                // After a wrong answer, ask the other endpoint first.
                const endpoints = (mismatches + flip) % 2 ? ["wbi/v2", "v2"] : ["v2", "wbi/v2"];
                const aid = info.data?.aid ? "&aid=" + info.data.aid : "";
                const ask = path => get("https://api.bilibili.com/x/player/" + path + "?bvid=" + bv + aid + "&cid=" + cid);
                let player = await ask(endpoints[0]);
                if (!player.data?.subtitle?.subtitles?.length && player.code !== -352 && player.code !== -412) player = await ask(endpoints[1]);
                if (player.code !== 0) throw Error("Player API " + player.code + ": " + player.message);
                const track = player.data?.subtitle?.subtitles?.find(t => /zh/i.test(t.lan));
                if (!track?.subtitle_url) throw Error("No accessible Chinese CC track — sign in and enable CC in Bilibili");
                const u = new URL(track.subtitle_url, location.href);
                if (u.protocol !== "https:" || !/(^|\.)hdslb\.com$/.test(u.hostname)) throw Error("Unexpected subtitle host");
                const data = await get(u.href);
                if (e !== epoch || !enabled) return;
                cues = (data.body || []).map(c => ({ from: +c.from, to: +c.to, text: String(c.content || "") }))
                    .filter(c => Number.isFinite(c.from) && Number.isFinite(c.to) && c.text.trim()).sort((a, b) => a.from - b.from);
                published = false;
                if (!cues.length) throw Error("Empty subtitle track");
            } catch (ex) {
                if (e === epoch) { error = ex.message; retryAt = Date.now() + 15000; }
            } finally { if (e === epoch) busy = false; }
        }

        // Where the narrator really pauses, heard from the video's own audio. Listening only:
        // the sound is read from a copy of the stream, so playback is never touched.
        const ear = { timer: 0, failed: false, ctx: null, an: null, buf: null, hist: [], loud: 0, age: 0, quiet: null, pauses: [], lastT: 0 };
        function hear(on) {
            const v = video();
            if (!on || !v) { if (ear.timer) { clearInterval(ear.timer); ear.timer = 0; } return; }
            if (ear.timer || ear.failed) return;
            try {
                const stream = (v.captureStream || v.mozCaptureStream)?.call(v);
                const tracks = stream?.getAudioTracks() || [];
                if (!tracks.length) return; // not playing yet; try again on the next tick
                ear.ctx = new (window.AudioContext || window.webkitAudioContext)();
                ear.an = ear.ctx.createAnalyser();
                ear.an.fftSize = 1024;
                ear.ctx.createMediaStreamSource(new MediaStream(tracks)).connect(ear.an);
                ear.buf = new Float32Array(ear.an.fftSize);
                ear.timer = setInterval(listen, 20);
            } catch { ear.failed = true; }
        }
        function listen() {
            const v = video();
            if (!v || !ear.an) return;
            if (ear.ctx.state === "suspended") ear.ctx.resume().catch(() => {});
            const t = v.currentTime;
            if (v.paused || v.seeking || Math.abs(t - ear.lastT) > 1.5) { ear.quiet = null; ear.hist = []; ear.loud = 0; if (Math.abs(t - ear.lastT) > 1.5) ear.pauses = []; ear.lastT = t; if (v.paused || v.seeking) return; }
            ear.lastT = t;
            ear.an.getFloatTimeDomainData(ear.buf);
            let sum = 0;
            for (const x of ear.buf) sum += x * x;
            const level = Math.sqrt(sum / ear.buf.length);
            ear.hist.push(level);
            if (ear.hist.length > 150) ear.hist.shift();
            if (ear.hist.length < 60) return;
            // Compared with the recent loud passages, so a quiet recording and a loud one behave alike.
            // The loud level drifts slowly, so it is worked out a few times a second rather than every 20 ms.
            if (!ear.loud || ++ear.age >= 12) { ear.age = 0; const sorted = Float32Array.from(ear.hist).sort(); ear.loud = sorted[Math.floor(sorted.length * 0.8)]; }
            const loud = ear.loud;
            if (loud < 0.004) { ear.quiet = null; return; } // no sound reaching the analyser: nothing to learn
            if (level < loud * 0.22) { if (ear.quiet === null) ear.quiet = t; return; }
            if (ear.quiet !== null) {
                const length = t - ear.quiet;
                if (length >= 0.11 && length <= 1.6) ear.pauses = [...ear.pauses, [ear.quiet, t]].slice(-14);
                ear.quiet = null;
            }
        }
        const heard = () => ear.pauses.filter(p => p[1] > video().currentTime - 12).map(p => [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100]);

        // The subtitle the player itself is showing right now.
        const onScreen = () => (document.querySelector(".bpx-player-subtitle-panel-text, .bili-subtitle-x-subtitle-panel-text, .bpx-player-subtitle-panel-wrap")?.textContent || "").replace(/\s+/g, "");
        const pairs = s => { const out = new Set(), x = s.replace(/[\s\p{P}\p{S}]/gu, ""); for (let i = 0; i < x.length - 1; i++) out.add(x.slice(i, i + 2)); return out; };
        const similar = (a, b) => {
            const x = pairs(a), y = pairs(b);
            if (!x.size || !y.size) return 1;
            let n = 0;
            for (const g of x) if (y.has(g)) n++;
            return n / Math.min(x.size, y.size);
        };

        // Bilibili sometimes returns another video's subtitles. Compare with what the player shows.
        function verify(v, i) {
            const shown = onScreen();
            if (!shown || shown === shownBefore || Date.now() < quietUntil || v.seeking) return;
            shownBefore = shown;
            if (cues.slice(Math.max(0, i - 3), i + 4).some(c => similar(c.text, shown) >= 0.3)) { strikes = 0; return; }
            if (++strikes < (v.paused ? 1 : 2)) return;
            strikes = 0; badLoads++;
            cues = []; published = false; last = "";
            if (badLoads >= 2) {
                // Two wrong tracks in a row: follow the on-screen subtitles instead.
                live = true; liveCues = [];
                GM_setValue(TRACK, null);
            } else { flip++; epoch++; busy = false; error = "Subtitles did not match this video"; retryAt = Date.now() + 1000; }
        }

        function liveTick(v) {
            label("Novel Sync: following the on-screen subtitles. Click to try the subtitle file again.");
            if (!v) return report({ total: 0, error: "Loading subtitles" });
            const shown = onScreen();
            if (shown && shown !== liveCues.at(-1)?.text) liveCues.push({ from: v.currentTime, to: v.currentTime + 3, text: shown });
            const i = liveCues.length - 1;
            const sig = [key, i, v.paused, Math.floor(v.currentTime), "live"].join(":");
            if (sig === last && Date.now() - lastSent < 3000) return;
            lastSent = Date.now(); last = sig;
            report({ i, time: v.currentTime, duration: v.duration, rate: v.playbackRate, total: liveCues.length, cue: liveCues[i] || null, context: liveCues.slice(Math.max(0, i - 1)), live: true });
        }

        function retry() { flip++; live = false; badLoads = 0; strikes = 0; liveCues = []; epoch++; busy = false; error = ""; cues = []; last = ""; published = false; tick(); }

        async function tick() {
            if (!enabled) return;
            const current = videoKey();
            if (!current) return;
            if (current !== key) {
                // The linked tab moved on to another part of the same video: follow it.
                if (key && GM_getValue(TARGET, "") === key && GM_getValue(OWNER, null)?.id === me &&
                    current.split(":")[0] === key.split(":")[0]) GM_setValue(TARGET, current);
                key = current; cues = []; error = ""; last = ""; commandStatus = ""; mismatches = 0; flip = 0; badLoads = 0; strikes = 0; live = false; liveCues = []; published = false; announced = 0; epoch++; busy = false; fresh = true;
            }
            const v = video();
            announce(v);
            const target = GM_getValue(TARGET, "");
            if (target && target !== key) {
                standby = true;
                const [, want] = target.split(":");
                return label(target.split(":")[0] === key.split(":")[0]
                    ? `Novel Sync: the reader is linked to part ${want}, this is part ${key.split(":")[1]}. Click to use this part.`
                    : "Novel Sync: the reader is linked to another video. Click to use this one.");
            }
            // A video that was just reopened takes over from the copy that was closed.
            const owner = GM_getValue(OWNER, null), seenOwner = owner && openTabs()[owner.id];
            const takeover = fresh && target === key && owner?.id !== me && (!seenOwner || Date.now() - seenOwner.stamp > 20000);
            fresh = false;
            if (!claim(takeover)) {
                standby = true;
                return label("Novel Sync: another tab is linked. Click to use this one.");
            }
            standby = false;
            if (error && Date.now() >= retryAt) error = "";
            if (live) return liveTick(v);
            if (!cues.length && !busy && !error) {
                const [bv, part] = key.split(":");
                await loadSubtitles(bv, Number(part));
                if (key !== current) return;
            }
            if (!enabled) return;
            // Subtitles that run well past the end of the video belong to something else.
            if (cues.length && v && Number.isFinite(v.duration) && v.duration > 0 && mismatches < 3) {
                const end = cues.reduce((max, c) => Math.max(max, c.to), 0);
                if (end > v.duration + Math.max(15, v.duration * 0.05) || (v.duration > 600 && end < v.duration * 0.6)) {
                    mismatches++; cues = []; published = false;
                    error = "Subtitles did not match this video"; retryAt = Date.now() + 3000;
                }
            }
            label(error ? "Novel Sync: " + error + " (click to retry)" : cues.length ? "Novel Sync: linked, part " + key.split(":")[1] + ". Click to turn off." : "Novel Sync: loading subtitles…");
            if (v && !v.paused) commandStatus = "";
            if (!v || !cues.length) return report({ total: 0, error: error || "Loading subtitles" });
            if (!published) { GM_setValue(TRACK, { key, cues }); published = true; }
            let lo = 0, hi = cues.length;
            while (lo < hi) { const m = (lo + hi) >> 1; if (cues[m].from <= v.currentTime) lo = m + 1; else hi = m; }
            const i = lo - 1, c = cues[i];
            verify(v, Math.max(0, i));
            if (!cues.length) return;
            hear(!!GM_getValue(BS + "-ear", false));
            const sig = [key, i, v.paused, Math.floor(v.currentTime), commandStatus, ear.pauses.length, ear.pauses.at(-1)?.[1] | 0].join(":");
            if (sig !== last || Date.now() - lastSent > 3000) {
                lastSent = Date.now(); last = sig;
                report({ i, time: v.currentTime, duration: v.duration, rate: v.playbackRate, total: cues.length, cue: c || null, context: cues.slice(Math.max(0, i - 1), i + 3), pauses: ear.timer ? heard() : undefined });
            }
        }

        b.onclick = () => {
            if (!enabled) { enabled = true; key = ""; label("Novel Sync: loading…"); tick(); return; }
            if (standby) { GM_setValue(TARGET, videoKey()); claim(true); last = ""; tick(); return; }
            if (error || live) return retry();
            enabled = false; epoch++; busy = false; release();
            GM_setValue(BS, { error: "Bilibili sync disabled", stamp: Date.now() });
            label("Novel Sync: off. Click to turn on.");
        };

        const blocked = () => { commandStatus = "Play blocked"; last = ""; tick(); };
        GM_addValueChangeListener(BS + "-command", (_n, _o, c, remote) => {
            if (!remote || !enabled || !c) return;
            if (c.action === "link") {
                if (c.id === me) { claim(true); last = ""; announced = 0; tick(); }
                return;
            }
            if (c.key !== key) return;
            // The linked tab answers, even while the browser is throttling it.
            const owner = GM_getValue(OWNER, null);
            if (!c.force && owner && owner.id !== me && owner.key === key && openTabs()[owner.id]) return;
            claim(true);
            if (c.action === "ping") { last = ""; announced = 0; tick(); return; }
            if (c.action === "retry") return retry();
            const v = video();
            if (!v) return;
            if (c.action === "toggle") { if (v.paused) v.play().catch(blocked); else v.pause(); }
            if (c.action === "pause") { v.pause(); last = ""; tick(); }
            if (c.action === "play") v.play().catch(blocked);
            if (c.action === "seek") v.currentTime = Math.max(0, v.currentTime + c.delta);
            if (["absolute", "absolute-play"].includes(c.action) && Number.isFinite(c.delta)) {
                v.currentTime = Math.max(0, Math.min(v.duration || Infinity, c.delta));
                seekAck = c.stamp; last = ""; quietUntil = Date.now() + 2500;
                if (c.action === "absolute-play") v.play().catch(blocked);
                tick();
            }
        });
        setInterval(tick, 300);
        document.addEventListener("visibilitychange", () => { last = ""; announced = 0; tick(); });
        document.addEventListener("timeupdate", tick, true);
        document.addEventListener("seeked", () => { quietUntil = Date.now() + 2000; }, true);
        window.addEventListener("pagehide", release);
        window.addEventListener("pageshow", () => { announced = 0; last = ""; });
        tick();
    }

    let bsOn=false, bsLast='', bsKey='', bsIndex=-1, bsBusy=false, bsButton=null, bsFailures=0, bsCache=new WeakMap();
    let bsConvert=s=>s;try{if(typeof OpenCC!=='undefined')bsConvert=OpenCC.Converter({from:'tw',to:'cn'});}catch(e){console.warn('Bili normalization',e);}
    function bsNorm(s){return bsConvert(String(s).normalize('NFKC')).replace(/[^\p{L}\p{N}]/gu,'').toLowerCase();}
    const bsTokenMemo=new Map(); function bsMemoTokens(s){if(!bsTokenMemo.has(s)){if(bsTokenMemo.size>20000)bsTokenMemo.clear();bsTokenMemo.set(s,bsTokens(s));}return bsTokenMemo.get(s);} function bsTokens(s){const chars=Array.from(bsNorm(s));let py=[];try{py=pinyinPro.pinyin(chars.join(''),{toneType:'none',type:'array',nonZh:'consecutive'});}catch{}return chars.map((c,i)=>({c,p:py.length===chars.length?py[i]:c}));}
    function bsCost(a,b){return a.c===b.c?0:cfg.biliPinyin!==false&&a.p===b.p&&a.p!==a.c?0.2:1;}
    const BS_FILLER=new Set(Array.from('啊呀哼唉哦嗯呃喔哈嘿'));function bsGap(a){return BS_FILLER.has(a.c)?0.25:0.85;}
    // Semi-global alignment: free prefix/suffix in the novel, penalize internal edits.
    function bsScore(q,t){if(!q.length||!t.length)return 0;const py=cfg.biliPinyin!==false,gt=t.map(bsGap);let prev=new Float32Array(t.length+1),cur=new Float32Array(t.length+1);for(let i=1;i<=q.length;i++){const qi=q[i-1],gq=bsGap(qi),qc=qi.c,qp=py&&qi.p!==qc?qi.p:null;cur[0]=prev[0]+gq;for(let j=1;j<=t.length;j++){const tj=t[j-1],sub=prev[j-1]+(tj.c===qc?0:qp!==null&&tj.p===qp?0.2:1);const del=prev[j]+gq,ins=cur[j-1]+gt[j-1];cur[j]=del<ins?(del<sub?del:sub):(ins<sub?ins:sub);}[prev,cur]=[cur,prev];}let best=Infinity;for(let j=1;j<=t.length;j++)if(prev[j]<best)best=prev[j];return Math.max(0,1-best/q.length);}
    // The best score a sentence could possibly get: every subtitle character with no counterpart (by sound) costs at least its gap.
    const bsBagMemo=new WeakMap(),bsBagKey=x=>cfg.biliPinyin!==false?x.p:x.c;
    function bsBag(i){const item=st.queue[i];if(!item)return null;let bag=bsBagMemo.get(item);const py=cfg.biliPinyin!==false;if(!bag||bag.py!==py){bag={py,map:new Map()};for(const x of bsItem(i)){const k=bsBagKey(x);bag.map.set(k,(bag.map.get(k)||0)+1);}bsBagMemo.set(item,bag);}return bag.map;}
    const bsLeft=new Map();
    function bsReach(q,i){const a=bsBag(i),b=bsBag(i+1);bsLeft.clear();if(a)for(const [k,n] of a)bsLeft.set(k,n);if(b)for(const [k,n] of b)bsLeft.set(k,(bsLeft.get(k)||0)+n);let cost=0;for(const x of q){const k=bsBagKey(x),n=bsLeft.get(k);if(n>0)bsLeft.set(k,n-1);else cost+=bsGap(x);}return 1-cost/q.length;}
    function bsItem(i){const item=st.queue[i];if(!item)return [];let t=bsCache.get(item);if(!t){t=bsTokens(item.text);bsCache.set(item,t);}return t;}
    function bsFind(data,global){const q=bsTokens(data.cue.text);if(q.length<4)return null;const context=bsTokens((data.context||[]).map(c=>c.text).join(''));const anchor=bsIndex<0?st.index:bsIndex;const start=global?0:Math.max(0,anchor-5),end=global?st.queue.length:Math.min(st.queue.length,anchor+Math.max(8,Math.ceil((cfg.biliRange??500)/25)));let best=null,second=null;
        for(let i=start;i<end;i++){const own=bsItem(i);if(!own.length||bsReach(q,i)<.52)continue;const joined=own.concat(bsItem(i+1));let score=bsScore(q,own),cross=bsScore(q,joined);if(cross>score+.08&&score>=.35)score=cross-.04;
            // Local clause swap, including attribution after quoted speech.
            const raw=st.queue[i].text;const clauses=raw.split(/[，。！？：；「」『』“”]/).filter(x=>bsNorm(x).length>=2);if(cfg.biliReorder!==false&&clauses.length>=2&&clauses.length<=5){for(let j=0;j<clauses.length-1;j++){const alt=clauses.slice();[alt[j],alt[j+1]]=[alt[j+1],alt[j]];score=Math.max(score,bsScore(q,bsMemoTokens(alt.join('')))-.025);}}
            if(score<.52)continue;const near=bsItem(i-1).concat(own,bsItem(i+1),bsItem(i+2));const ctx=context.length?bsScore(context,near):0;const rank=.78*score+.22*ctx-(global?0:Math.min(.12,Math.abs(i-anchor)*.006));const hit={i,score,rank};if(!best||rank>best.rank){second=best;best=hit;}else if(!second||rank>second.rank)second=hit;
        }if(!best||best.score<(cfg.biliConfidence??75)/100||best.rank<.62)return null;if(second&&Math.abs(second.i-best.i)>1&&best.rank-second.rank<.035)return null;return best;}
    // =====================================
    // Bilibili sync: the reader's side of the connection, its status and panel
    // =====================================

    const BS_LIVE_MS = 20000;  // a report this recent means the tab is connected
    const BS_TAB_MS = 90000;   // throttled background tabs report rarely
    let bsPinged = 0;

    const bsTarget = () => GM_getValue(BS + "-target", "") || "";

    // Open video tabs, one per video part, playing and recent ones first.
    function bsTabs() {
        const map = GM_getValue(BS + "-seen", null) || {};
        const tabs = Object.entries(map).map(([id, tab]) => ({ id, ...tab }))
            .filter(tab => tab.key && Date.now() - tab.stamp < BS_TAB_MS)
            .sort((a, b) => Number(b.playing) - Number(a.playing) || b.stamp - a.stamp);
        return tabs.filter((tab, i) => tabs.findIndex(t => t.key === tab.key) === i);
    }

    function bsLive(data = bsFresh()) {
        const target = bsTarget();
        return !!data && Date.now() - data.stamp < BS_LIVE_MS && (!target || !data.key || data.key === target);
    }

    function bsVideoName(key) {
        const tab = bsTabs().find(t => t.key === key);
        if (tab?.title) return tab.title;
        const [bv, part] = String(key).split(":");
        return bv + nt(", part ", "，分P ") + part;
    }

    // Accepts a full link, shared text that contains one, or a bare BV number.
    function bsParseURL(text) {
        const value = String(text || "").trim();
        const bv = value.match(/BV[0-9A-Za-z]{8,}/)?.[0];
        if (!bv) return null;
        const part = Number(value.match(/[?&]p=(\d+)/)?.[1] || 1);
        return { key: bv + ":" + part, url: `https://www.bilibili.com/video/${bv}/?p=${part}` };
    }

    function bsResetPlace() {
        bsSeekSerial++; bsSeekPending = null; bsTrackCache = null;
        bsLast = ""; bsKey = ""; bsIndex = -1; bsFailures = 0;
    }

    function bsLink(tab) {
        // Choosing a live video is choosing live audio, even when it is the same video that is saved.
        if (offline.on) offlineStop();
        const [bv, part] = tab.key.split(":");
        cfg.biliURL = `https://www.bilibili.com/video/${bv}/?p=${part}`;
        save();
        bsResetPlace();
        clearAlignmentPaint();
        bsData = null;
        GM_setValue(BS + "-target", tab.key);
        GM_setValue(BS, null);
        if (tab.id) GM_setValue(BS + "-command", { key: tab.key, action: "link", id: tab.id, stamp: Date.now() });
        ui.bsChoosing = false;
        bsReport();
    }

    // Back to the live Bilibili tab: the last video that was linked, or a choice if there was none.
    function bsUseLive() {
        if (!offline.on) return;
        offlineStop();
        const video = bsParseURL(cfg.biliURL);
        bsResetPlace();
        clearAlignmentPaint();
        bsData = null;
        GM_setValue(BS + "-target", video?.key || "");
        GM_setValue(BS, null);
        ui.bsChoosing = !video;
        if (video) bsCommand("ping", undefined, true);
        syncSettingsControls();
        bsReport();
    }

    // The two sources side by side: exactly one is playing.
    function bsAudioSwitch(parent) {
        const row = settingRow(parent, nt("Audio from", "音訊來源"), {}, "cx-stack cx-source");
        const group = el("div");
        group.className = "cx-seg";
        group.setAttribute("role", "group");
        group.setAttribute("aria-label", nt("Audio from", "音訊來源"));
        const choices = [[true, nt("Saved on this device", "已儲存"), "download", () => offlineUseSaved()], [false, nt("Live Bilibili tab", "即時 Bilibili"), "tv", bsUseLive]];
        for (const [saved, label, name, run] of choices) {
            const b = button(group, "", run);
            b.insertAdjacentHTML("beforeend", icon(name));
            b.append(el("span", label));
            bind(b, () => {
                b.setAttribute("aria-pressed", String(offline.on === saved));
                b.disabled = saved && !offline.on && !offline.parts.some(p => p.state === "done");
            });
        }
        row.append(group);
        bind(row, () => { row.hidden = !bsOn; });
        if (!offline.loaded) offlineRefresh();
        return row;
    }

    function bsReloadSubtitles() {
        if (offline.on) return offlineReloadSubtitles();
        bsTrackCache = null;
        bsCommand("retry", undefined, true);
        setStatus(nt("Asked the video tab to reload subtitles", "已要求影片分頁重新載入字幕"));
    }

    // Returns a message when the text is not a usable link.
    function bsOpenVideo(text) {
        const video = bsParseURL(text);
        if (!video) {
            return /b23\.tv/.test(text)
                ? nt("Short b23.tv links cannot be read. Open it, then copy the full address.", "無法讀取 b23.tv 短網址，請開啟後複製完整網址。")
                : nt("Paste a Bilibili video link that contains a BV number.", "請貼上包含 BV 號的 Bilibili 影片網址。");
        }
        const open = bsOpenTab(video.key);
        if (!bsOn) bsToggle();
        bsLink(open || video);
        if (!open) window.open(video.url, "_blank");
        return "";
    }

    // The linked video is closed and exactly one other is open: use that one.
    function bsAdoptTab() {
        const tabs = bsTabs();
        if (tabs.length === 1 && tabs[0].key !== bsTarget() && Date.now() - tabs[0].stamp < BS_LIVE_MS) bsLink(tabs[0]);
    }

    function bsToggle() {
        if (bsOn && offline.on) offlineStop();
        if (bsOn) bsCommand("pause");
        bsOn = !bsOn;
        bsResetPlace();
        clearAlignmentPaint();
        bsDisarm();
        if (bsOn) {
            cancelPlayback();
            st.playing = false;
            st.paused = false;
            bsAdoptTab();
            if (bsTarget()) bsCommand("ping");
        } else {
            st.playing = false;
            st.paused = false;
            clearHighlight();
        }
        bsRefreshSource();
        updatePlayButton();
        syncSettingsControls();
        bsReport();
    }

    // A tab that reported moments ago for this video, as opposed to one that may have been closed.
    const bsOpenTab = key => bsTabs().find(t => t.key === key && Date.now() - t.stamp < BS_LIVE_MS);

    function bsCommand(action, delta, force) {
        if (offline.on) return offlineCommand(action, delta, force);
        const key = bsTarget() || GM_getValue(BS, null)?.key;
        if (!key) {
            if (!["pause", "ping"].includes(action)) setStatus(nt("Link a Bilibili video first", "請先連結 Bilibili 影片"));
            return;
        }
        const stamp = Date.now();
        GM_setValue(BS + "-command", { key, action, delta, force, stamp });
        return stamp;
    }

    // A quiet background tab is asked to answer before anyone gives up on it.
    function bsHeartbeat() {
        if (!bsOn || !st.active || bsSeekPending || Date.now() - bsPinged < 5000) return;
        const data = bsFresh();
        if (data && Date.now() - data.stamp < 6000) return;
        // Unanswered for a while: the tab that is listed may have been closed, so any tab with this video may reply.
        const silent = !data || Date.now() - data.stamp > 12000;
        bsPinged = Date.now();
        bsCommand("ping", undefined, silent);
    }
    setInterval(bsHeartbeat, 1000);

    async function bsAwaitPlayer() {
        let data = bsFresh();
        if (data?.player && Date.now() - data.stamp < BS_LIVE_MS) return data;
        bsCommand("ping");
        for (let i = 0; i < 15; i++) {
            await new Promise(resolve => setTimeout(resolve, 200));
            data = bsFresh();
            if (data?.player && Date.now() - data.stamp < 3000) break;
        }
        return data;
    }

    function bsNotice(message, working = false) {
        bsDiagnostic = message;
        bsReport();
        if (!working && /^(Seek failed|Seek timed out|Video changed)/.test(message)) setStatus(message);
    }

    // ---------- Telling the reader where the audio is ----------

    function bsArmAnchor() {
        if (!bsOn) return;
        closePopover();
        st.root.querySelector("#cnr-bili-panel")?.remove();
        ui.anchorArmed = true;
        st.root.dataset.anchor = "true";
        showToast(nt("Click the sentence you can hear now", "請點擊目前聽到的句子"), "anchor",
            { label: nt("Cancel", "取消"), run: bsDisarm }, 30000);
        clearTimeout(ui.anchorTimer);
        ui.anchorTimer = setTimeout(bsDisarm, 30000);
    }

    function bsDisarm() {
        clearTimeout(ui.anchorTimer);
        if (!ui.anchorArmed) return;
        ui.anchorArmed = false;
        if (st.root) delete st.root.dataset.anchor;
        if (st.status?.dataset.kind === "anchor") st.status.style.visibility = "hidden";
    }

    function bsAnchor(index) {
        bsDisarm();
        if (!st.queue[index]) return;
        bsSeekSerial++; bsSeekPending = null; bsFailures = 0;
        bsIndex = st.index = index;
        highlightCurrent();
        bsDiagnostic = "Position set by hand";
        // Continue matching around this sentence, not across the whole text.
        const data = bsFresh();
        bsKey = data?.key || "";
        bsLast = data ? data.key + ":" + (data.i - 1) : "";
        setStatus(nt("Following from this sentence", "由此句開始跟隨"));
        if (data) void bsReceive(data);
        bsReport();
    }

    // ---------- Status ----------

    function bsExplain(error) {
        if (/No accessible Chinese CC|Empty subtitle/.test(error)) return nt("No Chinese subtitles are available. Sign in to Bilibili on the video tab. A video without subtitles cannot be synced.", "沒有可用的中文字幕。請在影片分頁登入 Bilibili；沒有字幕的影片無法同步。");
        if (/-352|-412/.test(error)) return nt("Bilibili is refusing requests for now. Wait a minute, then retry.", "Bilibili 暫時拒絕請求，請稍候再試。");
        if (/disabled/.test(error)) return nt("Sync was turned off on the video tab. Click the Novel Sync button there.", "影片分頁已關閉同步，請按該頁的 Novel Sync 按鈕。");
        return error;
    }

    // One description of the connection, shared by the bar, the menus and the panel.
    function bsStatus() {
        const data = bsFresh(), target = bsTarget(), tabs = bsTabs();
        const state = (tone, short, title, detail = "", action = null) => ({ tone, short, title, detail, action });
        const hearing = [nt("I hear a different line", "我聽到的是別句"), bsArmAnchor];
        if (!bsLive(data)) {
            const open = bsOpenTab(target);
            if (!open && tabs.length) {
                const other = tabs[0];
                return state("warn", nt("Pick the video", "請選擇影片"), target ? nt("A different video is open", "開啟的是另一部影片") : nt("A video is open", "有影片已開啟"),
                    other.title, [nt("Use this video", "使用此影片"), () => bsLink(other)]);
            }
            if (!target) return state("idle", nt("No video linked", "尚未連結影片"), nt("No video linked", "尚未連結影片"),
                nt("Open a Bilibili video in another tab, or paste its link under Video.", "在另一分頁開啟 Bilibili 影片，或在「影片」貼上網址。"));
            return state(open ? "busy" : "warn", nt("Waiting for video", "等待影片"), nt("Waiting for the video tab", "等待影片分頁"),
                nt("If it is open, click that tab once to wake it.", "若已開啟，請點一下該分頁喚醒它。"),
                !open && cfg.biliURL ? [nt("Open the video", "開啟影片"), () => window.open(cfg.biliURL, "_blank")] : null);
        }
        if (data.error === "Loading subtitles") return state("busy", nt("Loading subtitles", "載入字幕"), nt("Loading subtitles", "載入字幕中"));
        if (data.error) return state("bad", nt("Sync problem", "同步問題"), nt("The video tab reports a problem", "影片分頁回報問題"), bsExplain(data.error),
            /disabled/.test(data.error) ? null : [nt("Retry", "重試"), () => bsCommand("retry")]);
        if (!data.player) return state("busy", nt("Waiting for player", "等待播放器"), nt("Waiting for the video player", "等待影片播放器"));
        if (bsSeekPending) return state("busy", nt("Finding your line", "尋找中"), nt("Finding that line in the audio", "正在音訊中尋找該句"));
        const time = bsClock(data.time);
        if (data.paused && /blocked/i.test(data.commandStatus || "")) return state("warn", nt("Press play on Bilibili", "請在影片頁播放"),
            nt("The browser blocked playback", "瀏覽器阻擋了播放"), nt("Press play once on the Bilibili tab. After that the controls here work.", "請在 Bilibili 分頁按一次播放，之後即可在此控制。"));
        if (bsFailures >= 2) return state("warn", nt("Lost your place", "找不到位置"), nt("The audio does not match the text", "音訊與內文不符"),
            nt("Click the sentence you can hear, or search for this chapter under Find your place.", "點擊目前聽到的句子，或在「尋找位置」搜尋本章。"), hearing);
        if (bsIndex >= 0) return data.paused
            ? state("idle", nt("Paused ", "暫停 ") + time, nt("Paused", "已暫停"), nt("Aligned with the text.", "已與內文對齊。"))
            : state("good", nt("Following ", "跟隨中 ") + time, nt("Following the audio", "正在跟隨音訊"), nt("Click any sentence to jump the video there.", "點擊任一句即可跳到該處。"));
        return data.paused
            ? state("idle", nt("Ready to play", "可播放"), nt("Connected", "已連接"), nt("Press play, or click a sentence to start the video there.", "按播放，或點擊句子從該處開始。"))
            : state("busy", nt("Listening", "比對中"), nt("Looking for a matching line", "正在尋找相符的句子"));
    }

    function bsStatusCard(parent, withOpen) {
        const card = el("div");
        card.className = "cx-row bs-status";
        card.setAttribute("role", "status");
        // What is playing, and where from: the one place that names the video.
        const now = el("div"), where = el("small"), what = el("strong"), sub = el("small");
        now.className = "bs-now";
        now.append(where, what, sub);
        const text = el("div"), title = el("strong"), detail = el("span"), actions = el("div");
        text.className = "bs-status-text";
        actions.className = "cx-chips";
        text.append(title, detail, actions);
        card.append(now, el("i"), text);
        parent.append(card);
        let signature = null;
        bind(card, () => {
            card.hidden = !bsOn;
            if (!bsOn) return;
            const s = bsStatus();
            const saved = offline.on, m = offline.meta, target = bsTarget();
            const name = saved ? (m ? `P${m.page} ${m.partTitle}` : "") : (target ? bsVideoName(target) : nt("No video linked", "尚未連結影片"));
            const next = [saved, name, saved ? m?.title : "", s.tone, s.title, s.detail, s.action?.[0]].join("|");
            if (next === signature) return;
            signature = next;
            card.dataset.source = saved ? "saved" : "live";
            where.textContent = saved ? nt("Saved on this device · no internet needed", "已儲存在此裝置 · 不需網路") : nt("Live from Bilibili · needs internet and the video tab", "即時取自 Bilibili · 需要網路與影片分頁");
            what.textContent = name;
            sub.textContent = saved ? (m?.title || "") : "";
            sub.hidden = !sub.textContent;
            card.dataset.tone = s.tone;
            title.textContent = s.title;
            detail.textContent = s.detail;
            detail.hidden = !s.detail;
            actions.replaceChildren();
            if (s.action) textButton(actions, s.action[0], s.action[1], "primary");
            if (withOpen) textButton(actions, nt("Open Bilibili sync", "開啟 Bilibili 同步"), () => bsPanel(true));
        });
        return card;
    }

    // The video tab only listens for pauses while word or phrase highlighting needs them.
    let bsEar = null;
    function bsReport() {
        const data = bsData;
        const wantEar = !!(bsOn && st.active && cfg.biliGranularity !== "sentence");
        if (wantEar !== bsEar) { bsEar = wantEar; GM_setValue(BS + "-ear", wantEar); }
        const status = bsOn ? bsStatus() : null;
        const phase = status ? status.title : "Text-to-speech active";
        const key = [phase, data?.key, data?.error, bsDiagnostic].join("|");
        if (key !== bsEventKey) {
            bsEventKey = key;
            bsEvents.push(new Date().toLocaleTimeString() + " · " + phase + " · " + bsDiagnostic);
            if (bsEvents.length > 40) bsEvents.shift();
        }
        if (!st.root) return;
        for (const card of st.root.querySelectorAll(".bs-status")) card._cxSync?.();
        st.root.querySelector("#cnr-bili-panel")?._refresh?.();
    }

    function bsDiagnosticRows(report) {
        const d = bsData, fresh = bsLive(d);
        const rows = [
            ["Connection", fresh ? "Connected · " + (d.key || "unknown") : "Waiting / stale"],
            ["Linked video", bsTarget() || "—"],
            ["Open video tabs", String(bsTabs().length)],
            ["Player", fresh && d.player ? "Detected" : "Not detected"],
            ["Transcript", fresh ? (d.total || 0) + " subtitles" : "Unavailable"],
            ["Last update", d ? Math.round((Date.now() - d.stamp) / 1000) + " s ago" : "—"],
            ["Playback", fresh ? (d.paused ? "Paused" : "Playing") + " · " + bsClock(d.time) : "—"],
            ["Pauses heard", cfg.biliGranularity === "sentence" ? "Not needed (sentence highlighting)" : fresh && d.pauses ? d.pauses.length + " recently" : "No audio signal · using even timing"],
            ["Loaded sentences", String(st.queue.length)],
            ["Current subtitle", fresh ? d.cue?.text || "—" : "—"],
            ["Match", bsDiagnostic || "—"],
            ["Request / error", d?.error || d?.stage || "—"]
        ];
        report.replaceChildren();
        for (const [label, value] of rows) {
            const row = el("div");
            row.className = "bs-diag-row";
            row.append(el("span", label), el("span", value));
            report.append(row);
        }
        const log = el("div", bsEvents.slice(-8).join("\n"));
        log.className = "bs-log";
        report.append(log);
    }

    // ---------- Settings shared by the panel and the settings drawer ----------

    function bsMatchingControls(parent) {
        const again = { apply: false, then: () => { bsLast = ""; } };
        const reindex = { apply: false, then: () => { bsIndexed = null; bsBuild = null; bsLast = ""; } };
        sliderControl(parent, nt("Minimum match confidence", "最低匹配信心"), "biliConfidence", 50, 95, 5, "%", again);
        sliderControl(parent, nt("Forward search range", "向後搜尋範圍"), "biliRange", 100, 2000, 100, "", again);
        toggleControl(parent, nt("Allow reordered phrases", "允許語句調序"), "biliReorder", reindex);
        toggleControl(parent, nt("Match by pinyin", "拼音匹配"), "biliPinyin", reindex);
        selectControl(parent, nt("Highlight", "標記範圍"), "biliGranularity",
            [["sentence", nt("Sentence", "句子")], ["phrase", nt("Subtitle phrase", "字幕片段")], ["word", nt("Estimated word", "估計詞語")]],
            { apply: false, then: () => { clearAlignmentPaint(); bsLast = ""; } });
        noteText(parent, nt("Lower the confidence if the reader often loses its place. Word timing is estimated.", "若經常跟丟，可降低信心值。詞語時間為估計值。"));
    }

    // ---------- The sync panel ----------

    // bsPanel() opens or closes the panel; bsPanel(true) only opens it.
    function bsPanel(open) {
        if (!st.root) return;
        const old = st.root.querySelector("#cnr-bili-panel");
        if (old) {
            if (open !== true) old.remove();
            return;
        }
        closeLayers("bili");
        bsDisarm();
        ui.bsChoosing = false;
        const panel = el("div");
        panel.id = "cnr-bili-panel";
        panel.className = "cx-ui cx-drawer open cnr-bili-ui";
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-label", nt("Bilibili sync", "Bilibili 同步"));
        const header = el("div");
        header.className = "cx-drawer-header";
        header.append(el("h2", nt("Bilibili sync", "Bilibili 同步")));
        iconButton(header, "close", nt("Close", "關閉"), () => panel.remove(), "drawer-close");
        panel.append(header);
        const top = el("div");
        top.className = "bs-top";
        panel.append(top);
        sourceSwitch(top);
        bsAudioSwitch(top);
        const scroller = el("div");
        scroller.className = "bs-scroll";
        panel.append(scroller);
        noteText(scroller, nt("Text-to-speech is on. Choose Bilibili above to follow a video instead.", "目前使用語音朗讀。選擇上方的 Bilibili 以跟隨影片。"), { when: () => !bsOn });
        const body = el("div");
        body.className = "bs-body";
        scroller.append(body);
        bind(body, () => { body.hidden = !bsOn; });
        bsStatusCard(body, false);

        // Which video
        const videoGroup = settingsGroup(body, nt("Live video", "即時影片"), { when: () => !offline.on });
        const linked = el("div");
        linked.className = "cx-row bs-linked";
        const linkedName = el("span");
        linked.append(linkedName);
        textButton(linked, nt("Choose", "選擇"), () => { ui.bsChoosing = !ui.bsChoosing; bsReport(); });
        videoGroup.append(linked);
        const saveRow = el("div");
        saveRow.className = "cx-row bs-linked";
        saveRow.append(el("span", nt("Save audio to listen offline", "儲存音訊供離線收聽")));
        textButton(saveRow, nt("Downloads", "下載"), () => downloadsOpen("audio"));
        videoGroup.append(saveRow);

        // Saved audio: pick another saved part
        const savedGroup = settingsGroup(body, nt("Saved audio", "已儲存的音訊"), { when: () => offline.on });
        const savedRow = el("div");
        savedRow.className = "cx-row bs-linked";
        savedRow.append(el("span", nt("Play another saved part", "播放其他已儲存的分P")));
        textButton(savedRow, nt("Choose", "選擇"), () => { ui.bsSavedOpen = !ui.bsSavedOpen; bsReport(); });
        const savedList = el("div");
        savedList.className = "cx-row cx-stack bs-tabs";
        const manageRow = el("div");
        manageRow.className = "cx-row bs-linked";
        manageRow.append(el("span", nt("Save or delete audio", "儲存或刪除音訊")));
        textButton(manageRow, nt("Downloads", "下載"), () => downloadsOpen("audio"));
        savedGroup.append(savedRow, savedList, manageRow);
        let savedShown = null;
        const chooser = el("div");
        chooser.className = "cx-row cx-stack";
        const tabList = el("div");
        tabList.className = "bs-tabs";
        const linkRow = el("div");
        linkRow.className = "bs-field";
        const url = el("input");
        url.type = "url";
        url.placeholder = nt("Paste a Bilibili video link", "貼上 Bilibili 影片網址");
        url.setAttribute("aria-label", url.placeholder);
        url.value = cfg.biliURL || "";
        linkRow.append(url);
        const problem = el("span");
        problem.className = "cx-help-text";
        problem.setAttribute("role", "alert");
        const connect = () => { problem.textContent = bsOpenVideo(url.value); };
        textButton(linkRow, nt("Open", "開啟"), connect, "primary");
        url.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); connect(); } };
        chooser.append(tabList, linkRow, problem);
        videoGroup.append(chooser);

        // Where in the audio
        const place = settingsGroup(body, nt("Find your place", "尋找位置"));
        const transport = el("div");
        transport.className = "cx-row cx-stack";
        const timeLabel = el("span");
        timeLabel.className = "cx-row-label";
        timeLabel.dataset.bsSeekLabel = "";
        const seek = el("input");
        seek.type = "range";
        seek.className = "cx-range";
        Object.assign(seek, { min: 0, max: 1000, value: 0 });
        seek.setAttribute("aria-label", nt("Audio position", "音訊位置"));
        seek.dataset.bsSeek = "";
        const paintSeek = () => seek.style.setProperty("--fill", seek.value / 10 + "%");
        seek.oninput = () => { paintSeek(); timeLabel.textContent = bsClock((bsData?.duration || 0) * seek.value / 1000); };
        seek.onchange = () => {
            if (!bsData?.duration) return;
            bsResetPlace();
            bsCommand("absolute", bsData.duration * seek.value / 1000);
        };
        seek.addEventListener("pointerdown", () => seek.dataset.drag = "1");
        for (const type of ["pointerup", "pointercancel"]) seek.addEventListener(type, () => delete seek.dataset.drag);
        const skip = el("div");
        skip.className = "bs-transport";
        textButton(skip, "−10 s", () => { bsResetPlace(); bsCommand("seek", -10); });
        const toggle = textButton(skip, "", () => bsCommand("toggle"), "primary");
        textButton(skip, "+10 s", () => { bsResetPlace(); bsCommand("seek", 10); });
        transport.append(timeLabel, seek, skip);
        place.append(transport);
        const results = el("div");
        results.dataset.bsResults = "1";
        results.className = "bs-results";
        actionBar(place, [
            [nt("I hear a different line", "我聽到的是別句"), bsArmAnchor],
            [nt("Find this chapter in the audio", "在音訊中尋找本章"), () => bsFindChapter(results)],
            [nt("Reload subtitles", "重新載入字幕"), bsReloadSubtitles]
        ]);
        const find = el("div");
        find.className = "cx-row cx-stack";
        const findRow = el("div");
        findRow.className = "bs-field";
        const query = el("input");
        query.type = "search";
        query.placeholder = nt("Search the subtitles", "搜尋字幕");
        query.setAttribute("aria-label", query.placeholder);
        const search = () => {
            results.replaceChildren();
            const track = GM_getValue(BS + "-track", null);
            if (!track?.cues?.length || track.key !== bsData?.key) { results.textContent = nt("Link a video and wait for its subtitles first.", "請先連結影片並等待字幕。"); return; }
            const wanted = bsNorm(query.value);
            if (!wanted) { results.textContent = nt("Type a phrase to look for.", "請輸入要尋找的詞句。"); return; }
            const hits = bsLiteralHits(track, wanted);
            if (hits.length) bsShowCandidates(track, hits, query.value);
            else results.textContent = nt("No match. Try a shorter phrase.", "沒有符合結果，請嘗試較短的詞句。");
        };
        findRow.append(query);
        textButton(findRow, nt("Search", "搜尋"), search);
        query.onkeydown = e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); search(); } };
        find.append(findRow, results);
        place.append(find);
        const timing = settingRow(place, nt("Highlight timing", "標記時間"), { help: nt("Use Earlier if the highlight lags behind the voice.", "若標記落後於聲音，請按「提早」。") }, "cx-stack");
        const nudge = el("div");
        nudge.className = "bs-nudge";
        const offset = el("output");
        const shift = by => {
            cfg.biliOffsetMs = clampNumber((Number(cfg.biliOffsetMs) || 0) + by, -3000, 3000);
            bsLast = "";
            save();
            syncSettingsControls();
        };
        textButton(nudge, nt("Later", "延後"), () => shift(-200));
        nudge.append(offset);
        textButton(nudge, nt("Earlier", "提早"), () => shift(200));
        timing.append(nudge);
        bind(timing, () => {
            const ms = Number(cfg.biliOffsetMs) || 0;
            offset.textContent = (ms > 0 ? "+" : "") + (ms / 1000).toFixed(1) + " s";
        });

        bsMatchingControls(settingsGroup(body, nt("Matching options", "匹配選項"), { collapsed: true, reset: true, resetKeys: ["biliReorder", "biliPinyin", "biliGranularity"] }));
        const trouble = settingsGroup(body, nt("Troubleshooting", "疑難排解"), { collapsed: true });
        const report = el("div");
        report.id = "cnr-bili-report";
        trouble.append(report);
        actionBar(trouble, [
            [nt("Copy diagnostics", "複製診斷資料"), () => copyText(bsDiagnosticText())]
        ]);

        let tabsShown = null;
        panel._refresh = () => {
            if (!bsOn) return;
            const data = bsData, target = bsTarget(), live = bsLive(data), tabs = bsTabs(), saved = offline.on;
            linked.hidden = !target;
            linkedName.textContent = target ? nt("Choose another video", "選擇其他影片") : "";
            chooser.hidden = saved || !(ui.bsChoosing || !target || !live);
            savedList.hidden = !saved || !ui.bsSavedOpen;
            const doneParts = offline.parts.filter(p => p.state === "done");
            const savedSignature = [saved && offline.key, ui.bsSavedOpen, doneParts.map(p => p.id).join()].join("|");
            if (savedSignature !== savedShown) {
                savedShown = savedSignature;
                savedList.replaceChildren();
                for (const part of doneParts) {
                    const row = textButton(savedList, "", () => { ui.bsSavedOpen = false; offlinePlay(part.id); }, "bs-tab");
                    row.append(el("span", `P${part.page} ${part.partTitle}`), el("small", `${part.title} · ${offlineClock(part.duration)}${offline.key === part.id ? nt(" · playing", " · 播放中") : ""}`));
                    if (offline.key === part.id) row.setAttribute("aria-current", "true");
                }
            }
            const signature = tabs.map(t => [t.key, t.title, t.key === target].join()).join("|");
            if (signature !== tabsShown) {
                tabsShown = signature;
                tabList.replaceChildren();
                for (const tab of tabs) {
                    if (tab.key === target) continue;
                    const row = textButton(tabList, "", () => bsLink(tab), "bs-tab");
                    row.append(el("span", tab.title || bsVideoName(tab.key)), el("small", nt("Part ", "分P ") + tab.key.split(":")[1] + nt(", open now", "，已開啟")));
                }
            }
            toggle.textContent = live && !data.paused ? nt("Pause video", "暫停影片") : nt("Play video", "播放影片");
            if (!seek.dataset.drag) {
                const known = live && data.duration > 0;
                seek.value = known ? Math.round(data.time / data.duration * 1000) : 0;
                paintSeek();
                timeLabel.textContent = known ? `${bsClock(data.time)} / ${bsClock(data.duration)}` : nt("No position yet", "尚無播放位置");
            }
            if (trouble.parentElement.open) bsDiagnosticRows(report);
        };
        trouble.parentElement.addEventListener("toggle", () => panel._refresh());

        st.root.append(panel);
        tuckScrollbar(scroller, panel);
        showChrome();
        for (const type of ["wheel", "touchstart", "touchmove", "touchend", "pointerdown", "pointerup"]) panel.addEventListener(type, e => e.stopPropagation(), { passive: true });
        syncSettingsControls();
        bsReport();
        panel.querySelector(".cx-drawer-close")?.focus({ preventScroll: true });
    }


    // =====================================
    // Offline Bilibili: saved audio and subtitles, played by the reader itself
    // =====================================
    // A video's parts are saved into this website's browser storage (audio in pieces, so a download can stop and
    // carry on). Playing a saved part works like a linked Bilibili tab: the reader gets the same reports
    // (which subtitle line is being said now) and uses the same matching to light the words in the novel.

    const OFF_DB = "cnr-offline-v1";
    const OFF_POS = "cnr-offline-pos-v1";
    const OFF_LAST = "cnr-offline-last-v1";
    const OFF_CHUNK = 2 * 1024 * 1024;
    const OFF_REFERER = "https://www.bilibili.com/";

    const offline = {
        on: false, key: "", audio: null, cues: [], meta: null, url: "", timer: 0, seekAck: 0, saved: 0,
        parts: [], loaded: false, storage: null,
        view: null, viewError: "", loadingView: false, picked: new Set(), from: "", to: "",
        queue: [], running: false, paused: false, current: "", progress: {}, errors: {}, abort: null, renderAt: 0
    };

    // ---------- Storage ----------

    let offlineDb = null;
    function offlineOpen() {
        offlineDb = offlineDb || new Promise((resolve, reject) => {
            const request = indexedDB.open(OFF_DB, 1);
            request.onupgradeneeded = () => {
                request.result.createObjectStore("parts", { keyPath: "id" });
                request.result.createObjectStore("chunks");
            };
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => { offlineDb = null; reject(request.error); };
        });
        return offlineDb;
    }

    const offlineReq = request => new Promise((resolve, reject) => { request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });

    async function offlineParts() {
        const db = await offlineOpen();
        return offlineReq(db.transaction("parts").objectStore("parts").getAll());
    }
    async function offlinePutPart(part) {
        const db = await offlineOpen();
        await offlineReq(db.transaction("parts", "readwrite").objectStore("parts").put(part));
    }
    async function offlinePutChunk(id, n, blob) {
        const db = await offlineOpen();
        await offlineReq(db.transaction("chunks", "readwrite").objectStore("chunks").put(blob, id + "#" + String(n).padStart(6, "0")));
    }
    async function offlineChunks(id) {
        const db = await offlineOpen();
        return offlineReq(db.transaction("chunks").objectStore("chunks").getAll(IDBKeyRange.bound(id + "#", id + "#￿")));
    }
    async function offlineDeletePart(id) {
        const db = await offlineOpen();
        await offlineReq(db.transaction("chunks", "readwrite").objectStore("chunks").delete(IDBKeyRange.bound(id + "#", id + "#￿")));
        await offlineReq(db.transaction("parts", "readwrite").objectStore("parts").delete(id));
    }

    async function offlineRefresh() {
        try { offline.parts = (await offlineParts()).sort((a, b) => a.bv === b.bv ? a.page - b.page : (a.added || 0) - (b.added || 0)); } catch (error) { offline.parts = []; offline.storeError = error.message; }
        try { offline.storage = await navigator.storage?.estimate?.(); } catch { offline.storage = null; }
        offline.loaded = true;
        offlineRender(true);
    }

    function offlineRender(now) {
        if (!now && Date.now() - offline.renderAt < 400) return;
        offline.renderAt = Date.now();
        downloadsRefresh();
    }

    // ---------- Bilibili requests ----------

    function offlineRequest(url, { range, type = "text" } = {}) {
        return new Promise((resolve, reject) => {
            const handle = GM_xmlhttpRequest({
                method: "GET", url, timeout: 60000, responseType: type,
                headers: { Referer: OFF_REFERER, ...(range ? { Range: `bytes=${range[0]}-${range[1]}` } : {}) },
                onload: r => (r.status >= 200 && r.status < 300) ? resolve(r) : reject(Object.assign(Error("HTTP " + r.status), { status: r.status })),
                onerror: r => reject(Error(r?.error || "Network error")),
                ontimeout: () => reject(Error("Request timed out")),
                onabort: () => reject(Error("Cancelled"))
            });
            offline.abort = () => handle?.abort?.();
        });
    }

    async function offlineJson(url) {
        const response = await offlineRequest(url);
        try { return JSON.parse(response.responseText); } catch { throw Error("Bilibili did not answer with data"); }
    }

    async function offlineVideoInfo(text) {
        const video = bsParseURL(text);
        if (!video) throw Error(nt("Paste a Bilibili video link that contains a BV number.", "請貼上包含 BV 號的 Bilibili 影片網址。"));
        const bv = video.key.split(":")[0];
        const info = await offlineJson("https://api.bilibili.com/x/web-interface/view?bvid=" + bv);
        if (info.code !== 0) throw Error(`Video API ${info.code}: ${info.message}`);
        const data = info.data;
        return {
            bv, aid: data.aid, title: data.title || bv, owner: data.owner?.name || "",
            pages: (data.pages || []).map(p => ({ page: p.page, cid: p.cid, part: p.part || "", duration: p.duration || 0 }))
        };
    }

    // Subtitles for one part, as the linked video tab would read them.
    async function offlineSubtitles(bv, aid, cid) {
        const ask = path => offlineJson(`https://api.bilibili.com/x/player/${path}?bvid=${bv}&aid=${aid}&cid=${cid}`);
        let player = await ask("wbi/v2");
        if (!player.data?.subtitle?.subtitles?.length) player = await ask("v2");
        if (player.code !== 0) throw Error(`Player API ${player.code}: ${player.message}`);
        const track = player.data?.subtitle?.subtitles?.find(t => /zh/i.test(t.lan));
        if (!track?.subtitle_url) throw Error(nt("No Chinese subtitle track — sign in to Bilibili and check that the video has subtitles", "找不到中文字幕，請登入 Bilibili 並確認影片有字幕"));
        const u = new URL(track.subtitle_url, "https://www.bilibili.com");
        if (u.protocol !== "https:" || !/(^|\.)hdslb\.com$/.test(u.hostname)) throw Error("Unexpected subtitle host");
        const data = await offlineJson(u.href);
        const cues = (data.body || []).map(c => ({ from: +c.from, to: +c.to, text: String(c.content || "") }))
            .filter(c => Number.isFinite(c.from) && Number.isFinite(c.to) && c.text.trim()).sort((a, b) => a.from - b.from);
        if (!cues.length) throw Error("Empty subtitle track");
        return cues;
    }

    // The smallest audio stream of a part, and its addresses (they expire, so they are asked for again when needed).
    async function offlineAudio(bv, aid, cid) {
        let lastError = "";
        for (const path of ["wbi/playurl", "playurl"]) {
            try {
                const result = await offlineJson(`https://api.bilibili.com/x/player/${path}?bvid=${bv}&avid=${aid}&cid=${cid}&fnval=16&fnver=0&fourk=1`);
                if (result.code !== 0) { lastError = `Audio API ${result.code}: ${result.message}`; continue; }
                const audio = (result.data?.dash?.audio || []).filter(a => a.baseUrl || a.base_url).sort((a, b) => a.bandwidth - b.bandwidth);
                if (!audio.length) { lastError = "No separate audio stream for this video"; continue; }
                const best = audio[0];
                return { urls: [best.baseUrl || best.base_url, ...(best.backupUrl || best.backup_url || [])], bandwidth: best.bandwidth, mime: best.mimeType || best.mime_type || "audio/mp4" };
            } catch (error) { lastError = error.message; }
        }
        throw Error(lastError || "Audio unavailable");
    }

    // ---------- Downloading ----------

    function offlineId(bv, page) { return bv + ":" + page; }

    function offlineWant(video, pages) {
        for (const page of pages) {
            const id = offlineId(video.bv, page.page);
            if (offline.queue.some(job => job.id === id)) continue;
            if (offline.parts.some(p => p.id === id && p.state === "done")) continue;
            offline.queue.push({ id, video, page });
        }
        offlineRun();
        offlineRender(true);
    }

    async function offlineRun() {
        if (offline.running) return;
        offline.running = true;
        offline.paused = false;
        try { navigator.storage?.persist?.(); } catch { }
        try {
            while (offline.queue.length && !offline.paused) {
                const job = offline.queue[0];
                offline.current = job.id;
                try { await offlineDownload(job); offline.queue.shift(); delete offline.errors[job.id]; }
                catch (error) {
                    if (error.message === "Cancelled" && offline.paused) break;
                    offline.errors[job.id] = error.message;
                    offline.queue.shift();
                }
                await offlineRefresh();
            }
        } finally { offline.running = false; offline.current = ""; offlineRender(true); }
    }

    function offlinePause() { offline.paused = true; offline.abort?.(); offlineRender(true); }
    function offlineCancelQueue() { offline.queue = []; offline.paused = true; offline.abort?.(); offlineRender(true); }

    async function offlineDownload({ id, video, page }) {
        const known = offline.parts.find(p => p.id === id);
        const part = known && known.state !== "done" ? known : {
            id, bv: video.bv, aid: video.aid, cid: page.cid, page: page.page, title: video.title, partTitle: page.part,
            duration: page.duration, added: Date.now(), state: "downloading", size: 0, chunks: 0, bytes: 0, cues: []
        };
        part.state = "downloading";
        if (!part.cues?.length) part.cues = await offlineSubtitles(video.bv, video.aid, page.cid);
        let stream = await offlineAudio(video.bv, video.aid, page.cid);
        let urlAt = 0;
        const fetchRange = async (from, to) => {
            let attempt = 0;
            for (;;) {
                try { return await offlineRequest(stream.urls[urlAt % stream.urls.length], { range: [from, to], type: "arraybuffer" }); }
                catch (error) {
                    if (error.message === "Cancelled" || offline.paused) throw error;
                    if (++attempt > 4) throw error;
                    // Expired or refused address: ask for a fresh one, then try the backup address.
                    if (/HTTP (403|404|410)/.test(error.message)) { try { stream = await offlineAudio(video.bv, video.aid, page.cid); } catch { urlAt++; } }
                    else await new Promise(r => setTimeout(r, 800 * attempt));
                }
            }
        };
        if (!part.size) {
            const probe = await fetchRange(0, 1);
            const header = String(probe.responseHeaders || "").match(/content-range:\s*bytes\s+\d+-\d+\/(\d+)/i);
            part.size = header ? Number(header[1]) : 0;
            if (!part.size) throw Error("The audio server did not say how large the file is");
        }
        part.mime = stream.mime;
        part.total = Math.ceil(part.size / OFF_CHUNK);
        await offlinePutPart(part);
        for (let n = part.chunks; n < part.total; n++) {
            if (offline.paused) throw Error("Cancelled");
            const from = n * OFF_CHUNK, to = Math.min(part.size - 1, from + OFF_CHUNK - 1);
            const response = await fetchRange(from, to);
            const buffer = response.response;
            if (!buffer || buffer.byteLength !== to - from + 1) throw Error("The audio download was cut short");
            await offlinePutChunk(id, n, new Blob([buffer]));
            part.chunks = n + 1;
            part.bytes = to + 1;
            offline.progress[id] = part.bytes / part.size;
            if (n % 4 === 3 || part.chunks === part.total) await offlinePutPart(part);
            offlineRender();
        }
        part.state = "done";
        part.finished = Date.now();
        await offlinePutPart(part);
        delete offline.progress[id];
    }

    // ---------- Playing ----------

    function offlinePositions() { return GM_getValue(OFF_POS, null) || {}; }

    async function offlinePlay(id, at) {
        const part = offline.parts.find(p => p.id === id) || (await offlineParts()).find(p => p.id === id);
        if (!part || part.state !== "done") return setStatus(nt("That part is not saved yet.", "尚未儲存該分P。"));
        offlineStopAudio();
        const chunks = await offlineChunks(id);
        if (!chunks.length) return setStatus(nt("The saved audio is missing. Download it again.", "找不到已儲存的音訊，請重新下載。"));
        const audio = new Audio();
        audio.preload = "auto";
        audio.src = offline.url = URL.createObjectURL(new Blob(chunks, { type: part.mime || "audio/mp4" }));
        offline.audio = audio;
        offline.meta = part;
        offline.cues = part.cues || [];
        offline.key = id;
        const wasOn = offline.on;
        offline.on = true;
        bsResetPlace();
        clearAlignmentPaint();
        bsData = null;
        GM_setValue(BS + "-target", id);
        GM_setValue(BS + "-track", { key: id, cues: offline.cues });
        if (!bsOn) bsToggle();
        const start = Number.isFinite(at) ? at : (offlinePositions()[id] || 0);
        audio.addEventListener("loadedmetadata", () => { if (start > 0 && start < (audio.duration || Infinity)) audio.currentTime = start; });
        audio.addEventListener("error", () => offlineProblem(audio));
        audio.addEventListener("seeked", offlinePublish);
        audio.addEventListener("play", offlinePublish);
        audio.addEventListener("pause", offlinePublish);
        audio.addEventListener("ended", offlineNext);
        audio.addEventListener("timeupdate", offlineTick);
        clearInterval(offline.timer);
        offline.timer = setInterval(offlineTick, 300);
        offlineMediaSession(part);
        offlineOpenChapter(part, start);
        try { await audio.play(); } catch { setStatus(nt("Press play to start the saved audio.", "請按播放開始已儲存的音訊。")); }
        offlinePublish();
        GM_setValue(OFF_LAST, id);
        syncSettingsControls();
        if (!wasOn) offlineRender(true);
    }

    // The saved part that was playing last, or the first one saved.
    async function offlineUseSaved() {
        if (offline.on) return;
        const parts = (await offlineParts()).filter(p => p.state === "done");
        if (!parts.length) return setStatus(nt("Nothing is saved yet. Download audio from Downloads first.", "尚未儲存任何音訊，請先到「下載」。"));
        const last = GM_getValue(OFF_LAST, "");
        const part = parts.find(p => p.id === last) || parts.sort((a, b) => a.bv === b.bv ? a.page - b.page : (a.added || 0) - (b.added || 0))[0];
        return offlinePlay(part.id);
    }

    // Ask Bilibili for the part's subtitles again and keep the new copy.
    async function offlineReloadSubtitles() {
        const part = offline.meta;
        if (!part) return;
        setStatus(nt("Reloading subtitles…", "重新載入字幕中…"));
        try {
            const cues = await offlineSubtitles(part.bv, part.aid, part.cid);
            const saved = { ...part, cues };
            await offlinePutPart(saved);
            offline.meta = saved; offline.cues = cues;
            const i = offline.parts.findIndex(p => p.id === part.id);
            if (i >= 0) offline.parts[i] = saved;
            bsResetPlace(); bsTrackCache = null;
            GM_setValue(BS + "-track", { key: part.id, cues });
            offlinePublish();
            setStatus(nt(`${plural(cues.length, "subtitle")} reloaded`, `已重新載入 ${cues.length} 句字幕`));
        } catch (error) { setStatus(nt("Could not reload subtitles: ", "無法重新載入字幕：") + error.message); }
    }

    function offlineProblem(audio) {
        const code = audio.error?.code, detail = { 1: "aborted", 2: "network", 3: "could not be decoded", 4: "format not supported" }[code] || "unknown";
        offline.problem = `Saved audio ${detail} (code ${code ?? "?"})`;
        setStatus(nt("The saved audio will not play: ", "已儲存的音訊無法播放：") + detail);
        offlineRender(true);
    }

    function offlineStopAudio() {
        clearInterval(offline.timer);
        offline.timer = 0;
        if (offline.audio) { offline.audio.pause(); offline.audio.removeAttribute("src"); offline.audio.load(); }
        if (offline.url) URL.revokeObjectURL(offline.url);
        offline.audio = null; offline.url = "";
    }

    // Leave offline mode (turning the Bilibili link off, or linking to a real video).
    function offlineStop() {
        if (!offline.on) return;
        offlineSavePlace();
        offlineStopAudio();
        offline.on = false; offline.key = ""; offline.cues = []; offline.meta = null;
        try { navigator.mediaSession.playbackState = "none"; } catch { }
        offlineRender(true);
        syncSettingsControls();
    }

    function offlineSavePlace() {
        if (!offline.audio || !offline.key) return;
        const places = offlinePositions();
        places[offline.key] = Math.floor(offline.audio.currentTime || 0);
        GM_setValue(OFF_POS, places);
        offline.saved = Date.now();
    }

    async function offlineNext() {
        const meta = offline.meta;
        if (!meta) return;
        const places = offlinePositions();
        delete places[meta.id];
        GM_setValue(OFF_POS, places);
        const next = offline.parts.find(p => p.bv === meta.bv && p.page === meta.page + 1 && p.state === "done");
        if (next) offlinePlay(next.id, 0);
        else { offlineStop(); setStatus(nt("Finished the last saved part.", "已播放完最後一個已儲存的分P。")); }
    }

    function offlineIndex(time) {
        const cues = offline.cues;
        let lo = 0, hi = cues.length;
        while (lo < hi) { const m = (lo + hi) >> 1; if (cues[m].from <= time) lo = m + 1; else hi = m; }
        return lo - 1;
    }

    // The same report a linked video tab would send.
    function offlinePublish() {
        const audio = offline.audio;
        if (!audio || !offline.on) return;
        const time = audio.currentTime || 0, i = offlineIndex(time), cues = offline.cues;
        const data = {
            key: offline.key, tab: "offline", player: true, paused: audio.paused, stage: "offline", seekAck: offline.seekAck, stamp: Date.now(),
            i, time, duration: audio.duration || offline.meta?.duration || 0, rate: audio.playbackRate, total: cues.length,
            cue: cues[i] || null, context: cues.slice(Math.max(0, i - 1), i + 3)
        };
        GM_setValue(BS, data);
        bsReceive(data);
        offline.last = [i, audio.paused, Math.floor(time)].join(":");
    }

    function offlineTick() {
        const audio = offline.audio;
        if (!audio || !offline.on) return;
        if (Date.now() - offline.saved > 5000) offlineSavePlace();
        const sig = [offlineIndex(audio.currentTime || 0), audio.paused, Math.floor(audio.currentTime || 0)].join(":");
        if (sig !== offline.last) offlinePublish();
        else if (!audio.paused && Date.now() - (bsData?.stamp || 0) > 2500) offlinePublish();
    }

    // Same commands the reader sends to a video tab.
    function offlineCommand(action, delta) {
        const audio = offline.audio, stamp = Date.now();
        if (!audio) return stamp;
        if (action === "toggle") { if (audio.paused) audio.play().catch(() => { }); else audio.pause(); }
        else if (action === "play") audio.play().catch(() => { });
        else if (action === "pause") audio.pause();
        else if (action === "seek") audio.currentTime = Math.max(0, audio.currentTime + delta);
        else if (action === "absolute" || action === "absolute-play") {
            if (Number.isFinite(delta)) audio.currentTime = Math.max(0, Math.min(audio.duration || Infinity, delta));
            offline.seekAck = stamp;
            if (action === "absolute-play") audio.play().catch(() => { });
        }
        offlinePublish();
        return stamp;
    }

    function offlineMediaSession(part) {
        if (!("mediaSession" in navigator)) return;
        try {
            navigator.mediaSession.metadata = new MediaMetadata({ title: part.partTitle || `P${part.page}`, artist: part.title, album: part.title });
            const set = (name, fn) => { try { navigator.mediaSession.setActionHandler(name, fn); } catch { } };
            set("play", () => offlineCommand("play"));
            set("pause", () => offlineCommand("pause"));
            set("seekbackward", () => offlineCommand("seek", -15));
            set("seekforward", () => offlineCommand("seek", 15));
            set("nexttrack", offlineNext);
        } catch { }
    }

    // Parts are often named for the chapters they hold ("yzts__056-901-940"): open the book near that place.
    function offlineOpenChapter(part, time) {
        try {
            const range = String(part.partTitle || "").match(/(\d{1,5})\s*[-–~]\s*(\d{1,5})\s*$/);
            if (!range) return;
            const first = Number(range[1]), last = Number(range[2]);
            if (!(last > first)) return;
            const guess = Math.min(last, first + Math.floor(((time || 0) / Math.max(1, part.duration)) * (last - first + 1)));
            const here = navNumber(st.root?.querySelector(".cnr-chapter h2")?.textContent || "");
            if (Number.isFinite(here) && here >= first - 1 && here <= last + 1) return;
            for (const [url, title] of navCatalog) if (navNumber(title) === guess) { navJump(url); return; }
        } catch { }
    }

    // ---------- The audio part of the Downloads drawer ----------

    function offlineBytes(n) {
        if (!(n > 0)) return "0 MB";
        return n >= 1073741824 ? (n / 1073741824).toFixed(1) + " GB" : Math.max(1, Math.round(n / 1048576)) + " MB";
    }
    function offlineClock(seconds) {
        const s = Math.round(seconds || 0), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
        return h ? `${h}:${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}` : `${m}:${String(s % 60).padStart(2, "0")}`;
    }
    const offlineEstimate = seconds => seconds * 8000; // about 64 kbit/s

    function renderOffline(list, meta) {
        if (!offline.loaded) { offlineRefresh(); meta.textContent = nt("Opening saved audio…", "正在開啟已儲存的音訊…"); return; }
        const done = offline.parts.filter(p => p.state === "done");
        const used = done.reduce((n, p) => n + (p.size || 0), 0);
        const free = offline.storage?.quota ? offline.storage.quota - (offline.storage.usage || 0) : 0;
        meta.textContent = nt(`${plural(done.length, "part")} saved · ${offlineBytes(used)}`, `已儲存 ${done.length} 個分P · ${offlineBytes(used)}`) +
            (free ? nt(` · about ${offlineBytes(free)} free for this site`, ` · 此網站約剩 ${offlineBytes(free)}`) : "");
        list.append(Object.assign(el("p", nt("Save a Bilibili playlist's audio and subtitles into this browser, then listen with the novel highlighted — no internet needed. Saved audio belongs to this website only.", "把 Bilibili 播放清單的音訊與字幕存進此瀏覽器，之後不需網路也能邊聽邊看高亮。已儲存的音訊只屬於此網站。")), { className: "cx-history-hint" }));

        // Add a playlist
        const form = el("div");
        form.className = "cx-chips cx-rename";
        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = nt("Paste a Bilibili video link", "貼上 Bilibili 影片網址");
        input.value = offline.link || "";
        input.addEventListener("input", () => { offline.link = input.value; });
        const load = async () => {
            offline.link = input.value;
            offline.viewError = ""; offline.loadingView = true; offline.view = null; offline.picked = new Set();
            offlineRender(true);
            try { offline.view = await offlineVideoInfo(input.value); offline.from = "1"; offline.to = String(offline.view.pages.length); }
            catch (error) { offline.viewError = error.message; }
            offline.loadingView = false;
            offlineRender(true);
        };
        input.addEventListener("keydown", e => { if (e.key === "Enter") load(); });
        form.append(input);
        textButton(form, offline.loadingView ? nt("Loading…", "載入中…") : nt("Load parts", "載入分P"), load, "primary");
        list.append(form);
        if (offline.viewError) list.append(Object.assign(el("p", offline.viewError), { className: "cx-history-hint cx-offline-error" }));

        const view = offline.view;
        if (view) {
            const card = el("section");
            card.className = "cx-book-card open cx-offline-card";
            list.append(card);
            const head = el("div");
            head.className = "cx-book-head";
            const words = el("div");
            words.className = "cx-book-words";
            words.append(Object.assign(el("strong", view.title), { className: "cx-book-title" }), el("small", nt(`${plural(view.pages.length, "part")} · ${offlineClock(view.pages.reduce((n, p) => n + p.duration, 0))} in all`, `共 ${view.pages.length} 個分P · ${offlineClock(view.pages.reduce((n, p) => n + p.duration, 0))}`)));
            head.append(words);
            card.append(head);
            const body = el("div");
            body.className = "cx-book-body";
            card.append(body);
            const range = el("div");
            range.className = "cx-chips cx-offline-range";
            const mk = (value, set, label) => {
                const box = document.createElement("input");
                box.type = "number"; box.min = "1"; box.max = String(view.pages.length); box.value = value; box.setAttribute("aria-label", label);
                box.addEventListener("input", () => set(box.value));
                return box;
            };
            range.append(el("span", nt("Parts", "分P")), mk(offline.from, v => { offline.from = v; }, "from"), el("span", nt("to", "至")), mk(offline.to, v => { offline.to = v; }, "to"));
            textButton(range, nt("Select range", "選取範圍"), () => {
                const a = Math.max(1, Number(offline.from) || 1), b = Math.min(view.pages.length, Number(offline.to) || view.pages.length);
                for (let n = a; n <= b; n++) offline.picked.add(n);
                offlineRender(true);
            }, "chip");
            textButton(range, nt("Clear", "清除"), () => { offline.picked.clear(); offlineRender(true); }, "chip");
            body.append(range);
            const chosen = view.pages.filter(p => offline.picked.has(p.page) && !offline.parts.some(x => x.id === offlineId(view.bv, p.page) && x.state === "done"));
            const total = chosen.reduce((n, p) => n + offlineEstimate(p.duration), 0);
            const actions = el("div");
            actions.className = "cx-chips";
            textButton(actions, chosen.length ? nt(`Download ${plural(chosen.length, "part")} (≈ ${offlineBytes(total)})`, `下載 ${chosen.length} 個分P（約 ${offlineBytes(total)}）`) : nt("Choose parts to download", "請先選取分P"), () => { offlineWant(view, chosen); offline.picked.clear(); }, "primary").disabled = !chosen.length;
            body.append(actions);
            const parts = el("div");
            parts.className = "cx-book-chapters cx-offline-parts";
            body.append(parts);
            for (const page of view.pages) {
                const id = offlineId(view.bv, page.page), saved = offline.parts.find(p => p.id === id);
                const row = el("label");
                row.className = "cx-offline-row" + (offline.picked.has(page.page) ? " picked" : "") + (saved?.state === "done" ? " saved" : "");
                const box = document.createElement("input");
                box.type = "checkbox";
                box.checked = offline.picked.has(page.page);
                box.disabled = saved?.state === "done";
                box.addEventListener("change", () => { if (box.checked) offline.picked.add(page.page); else offline.picked.delete(page.page); row.classList.toggle("picked", box.checked); offlineRender(true); });
                row.append(box, el("span", `P${page.page} ${page.part}`), el("small", saved?.state === "done" ? nt("saved", "已儲存") : offline.picked.has(page.page) ? nt("selected · ", "已選 · ") + offlineClock(page.duration) : offlineClock(page.duration)));
                parts.append(row);
            }
        }

        // The queue
        if (offline.queue.length) {
            const bar = el("div");
            bar.className = "cx-chips";
            const job = offline.queue.find(j => j.id === offline.current) || offline.queue[0];
            const pct = Math.round((offline.progress[job.id] || 0) * 100);
            bar.append(el("span", offline.paused ? nt(`Paused · ${plural(offline.queue.length, "part")} waiting`, `已暫停 · 尚有 ${offline.queue.length} 個分P`) : nt(`Downloading P${job.page.page} · ${pct}% · ${offline.queue.length} left`, `下載中 P${job.page.page} · ${pct}% · 剩 ${offline.queue.length} 個`)));
            if (offline.running && !offline.paused) textButton(bar, nt("Pause", "暫停"), offlinePause, "chip");
            else textButton(bar, nt("Resume", "繼續"), offlineRun, "chip");
            textButton(bar, nt("Cancel", "取消"), offlineCancelQueue, "chip");
            list.append(bar);
        }
        for (const [id, message] of Object.entries(offline.errors)) list.append(Object.assign(el("p", `${id}: ${message}`), { className: "cx-history-hint cx-offline-error" }));
        if (offline.problem) list.append(Object.assign(el("p", offline.problem), { className: "cx-history-hint cx-offline-error" }));

        // Saved parts, grouped by video
        const groups = new Map();
        for (const part of offline.parts) { if (!groups.has(part.bv)) groups.set(part.bv, []); groups.get(part.bv).push(part); }
        if (!groups.size) { list.append(Object.assign(el("p", nt("Nothing saved yet.", "尚未儲存任何分P。")), { className: "cx-history-hint" })); return; }
        const positions = offlinePositions();
        for (const [bv, parts] of groups) {
            const card = el("section");
            card.className = "cx-book-card open";
            list.append(card);
            const head = el("div");
            head.className = "cx-book-head";
            const words = el("div");
            words.className = "cx-book-words";
            const doneParts = parts.filter(p => p.state === "done");
            words.append(Object.assign(el("strong", parts[0].title), { className: "cx-book-title" }),
                el("small", nt(`${plural(doneParts.length, "part")} saved · ${offlineBytes(doneParts.reduce((n, p) => n + p.size, 0))}`, `已儲存 ${doneParts.length} 個分P · ${offlineBytes(doneParts.reduce((n, p) => n + p.size, 0))}`)));
            head.append(words);
            card.append(head);
            const body = el("div");
            body.className = "cx-book-body";
            card.append(body);
            const rows = el("div");
            rows.className = "cx-book-chapters";
            body.append(rows);
            for (const part of parts) {
                const row = navRow(rows, "cnr-saved-row");
                const playing = offline.on && offline.key === part.id;
                const b = button(row, "", () => part.state === "done" ? offlinePlay(part.id) : offlineRun());
                b.className = "cnr-nav-entry cx-history" + (playing ? " cx-offline-playing" : "");
                const bar = el("i");
                const pct = part.state === "done" ? Math.min(100, Math.round((positions[part.id] || 0) / Math.max(1, part.duration) * 100)) : Math.round(((offline.progress[part.id] ?? (part.bytes / Math.max(1, part.size))) || 0) * 100);
                bar.style.setProperty("--fill", pct + "%");
                const state = part.state === "done" ? (playing ? nt("Playing", "播放中") : positions[part.id] ? nt("Resume at ", "從 ") + offlineClock(positions[part.id]) : nt("Play", "播放")) : nt(`Not finished · ${pct}%`, `未完成 · ${pct}%`);
                b.append(el("strong", `P${part.page} ${part.partTitle}`), bar, el("small", `${state} · ${offlineClock(part.duration)} · ${offlineBytes(part.size)}`));
                iconButton(row, "trash", nt("Delete", "刪除"), async () => {
                    if (offline.key === part.id) offlineStop();
                    await offlineDeletePart(part.id);
                    const places = offlinePositions(); delete places[part.id]; GM_setValue(OFF_POS, places);
                    offlineRefresh();
                }, "mini").classList.add("cnr-nav-delete");
            }
        }
    }


    // =====================================
    // Downloads: one place for everything saved for offline use
    // =====================================
    // It is a drawer of its own, not a tab of the library: the library tabs are for reading (contents, bookmarks,
    // notes, search, history); saving things is an occasional task with its own two parts, novel text and audio.

    const downloads = { tab: "text", list: null, meta: null };

    function downloadsInstall(root) {
        const panel = drawer("cnr-downloads", nt("Downloads", "下載"));
        const seg = el("div");
        seg.className = "cx-seg cx-downloads-tabs";
        seg.setAttribute("role", "group");
        const tabs = window.__cnrApp ? [["audio", nt("Bilibili audio", "Bilibili 音訊"), "tv"]] : [["text", nt("Novel text", "小說文字"), "list"], ["audio", nt("Bilibili audio", "Bilibili 音訊"), "tv"]];
        for (const [id, label, name] of tabs) {
            const b = button(seg, "", () => downloadsOpen(id));
            b.dataset.tab = id;
            b.insertAdjacentHTML("beforeend", icon(name));
            b.append(el("span", label));
        }
        const meta = el("div");
        meta.className = "cnr-nav-meta";
        const list = el("div");
        list.className = "cnr-nav-list";
        panel.append(seg, meta, list);
        panel.addEventListener("keydown", e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); panel.classList.remove("open"); } });
        root.append(panel);
        downloads.list = list;
        downloads.meta = meta;
    }

    function downloadsOpen(tab = "text") {
        const root = st.root, panel = root?.querySelector("#cnr-downloads");
        if (!panel) return;
        if (window.__cnrApp) tab = "audio";
        const wasOpen = panel.classList.contains("open");
        closeLayers("downloads");
        const changed = !wasOpen || downloads.tab !== tab;
        downloads.tab = tab;
        panel.classList.add("open");
        showChrome();
        downloadsRender();
        if (changed) downloads.list.scrollTop = 0;
        panel.querySelector(`[data-tab="${tab}"]`)?.focus({ preventScroll: true });
        if (tab === "text") navLoadDirectory(root).then(downloadsRefresh);
    }

    function downloadsRender() {
        const panel = st.root?.querySelector("#cnr-downloads");
        if (!panel) return;
        for (const b of panel.querySelectorAll(".cx-downloads-tabs button")) b.setAttribute("aria-pressed", String(b.dataset.tab === downloads.tab));
        const { list, meta } = downloads, scroll = list.scrollTop;
        list.replaceChildren();
        meta.textContent = "";
        if (downloads.tab === "text") {
            meta.textContent = nt("Saves a book's chapters into the offline app.", "把書的章節儲存到離線 App。");
            renderTextExport(list);
        } else renderOffline(list, meta);
        list.scrollTop = scroll;
    }

    // Redraws only while the drawer is showing.
    function downloadsRefresh() {
        if (st.root?.querySelector("#cnr-downloads.open")) downloadsRender();
    }


    // =====================================
    // Save a book's text for the offline app
    // =====================================
    // The chapters are fetched here (this website allows it), packed into one file, and left in the script's own
    // storage ("outbox") where the app's page picks them up, or downloaded as a file to open in the app.

    const APP_OUTBOX = "cnr-outbox-v1";
    const APP_LIMIT = 9 * 1024 * 1024;
    const appPack = { from: "", to: "", state: "idle", done: 0, total: 0, message: "", file: null, sent: false, stop: false };

    function appHash(text) {
        let h = 5381;
        for (const c of text) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;
        return h.toString(36);
    }

    function appRender() {
        downloadsRefresh();
    }

    async function appCover() {
        try {
            const url = bookCover(document, location);
            if (!url) return "";
            const r = await http(url, { binary: true }).promise;
            const blob = r.response;
            if (!blob || blob.size > 400 * 1024 || !/^image\//.test(blob.type || "image/jpeg")) return "";
            return await new Promise(resolve => { const f = new FileReader(); f.onload = () => resolve(String(f.result)); f.onerror = () => resolve(""); f.readAsDataURL(blob); });
        } catch { return ""; }
    }

    async function appFetchChapter(url) {
        let failure;
        for (let attempt = 0; attempt < 3; attempt++) {
            try {
                const doc = new DOMParser().parseFromString((await http(url).promise).responseText, "text/html");
                return parseChapter(doc, url);
            } catch (error) {
                failure = error;
                await new Promise(r => setTimeout(r, 700 * (attempt + 1)));
            }
        }
        throw failure;
    }

    // The number a chapter is saved under: its own number from the title (a page of a split chapter adds one),
    // so saving more later lines up with what is already in the app.
    function appNumber(title, taken, last) {
        const base = navNumber(title);
        const part = chapterPart(title).part - 1;
        let n = Number.isFinite(base) ? base * 100 + Math.max(0, part) : last + 1;
        while (taken.has(n)) n++;
        taken.add(n);
        return n;
    }

    async function appSaveRun() {
        if (appPack.state === "running") return;
        Object.assign(appPack, { state: "running", done: 0, total: 0, message: "", file: null, sent: false, stop: false });
        appRender();
        try {
            await navLoadDirectory();
            const rows = foldedCatalog(sortedCatalog());
            const listed = navDirectoryLoaded && rows.length > 1;
            const chapters = [], failed = [], taken = new Set(), seen = new Set();
            let last = 0;
            const take = async (url, fallback) => {
                // A chapter may be cut into pages ("(1/2)") that the contents does not list: follow them.
                for (let page = 0; page < 12 && url && !seen.has(url); page++) {
                    seen.add(url);
                    let got;
                    try { got = await appFetchChapter(url); } catch { failed.push(fallback); return null; }
                    const title = got.title || fallback;
                    const n = appNumber(title, taken, last);
                    last = n;
                    chapters.push({ n, title, paragraphs: got.paragraphs });
                    const part = chapterPart(title);
                    if (!(part.total > 1 && part.part < part.total)) return got;
                    url = got.next;
                }
                return null;
            };
            if (listed) {
                const from = Math.min(rows.length, Math.max(1, Number(appPack.from) || 1));
                const to = Math.min(rows.length, Math.max(from, Number(appPack.to) || rows.length));
                const wanted = rows.slice(from - 1, to);
                appPack.total = wanted.length;
                for (let i = 0; i < wanted.length && !appPack.stop; i++) {
                    for (const url of wanted[i].urls) await take(url, wanted[i].title);
                    appPack.done = i + 1;
                    appRender();
                    await new Promise(r => setTimeout(r, 120));
                }
            } else {
                // No full contents list on this website: this chapter, then each "next chapter" link.
                const count = Math.min(300, Math.max(1, Number(appPack.count) || 10));
                appPack.total = count;
                let url = getVisibleChapterUrl() || location.href;
                for (let i = 0; i < count && url && !appPack.stop; i++) {
                    const got = await take(url, "");
                    appPack.done = i + 1;
                    appRender();
                    url = got?.next;
                    await new Promise(r => setTimeout(r, 120));
                }
            }
            if (!chapters.length) throw new Error(nt("No chapter could be read.", "沒有成功讀取任何章節。"));
            const registry = bookRegistry();
            const group = registry.groups[registry.index[navBook]];
            const title = (group?.title || bookTitle(document, location) || location.hostname).trim();
            const pack = { format: "cnr-book", v: 1, id: appHash(navBook), title, host: location.hostname.replace(/^www\./, ""), source: navBook, saved: Date.now(), cover: await appCover(), chapters };
            const text = JSON.stringify(pack);
            appPack.file = { name: `${title.replace(/[^\p{L}\p{N} ._-]/gu, "")}.cnrbook.json`, text };
            appPack.sent = false;
            if (typeof GM_setValue === "function" && text.length < APP_LIMIT) {
                try {
                    const box = JSON.parse(GM_getValue(APP_OUTBOX, "[]") || "[]").filter(p => p.id !== pack.id);
                    box.push(pack);
                    GM_setValue(APP_OUTBOX, JSON.stringify(box));
                    appPack.sent = true;
                } catch { /* the file still works */ }
            }
            appPack.state = "done";
            const whole = new Set(chapters.map(c => chapterPart(c.title).base)).size;
            const amount = whole === chapters.length ? plural(whole, "chapter") : `${plural(whole, "chapter")} (${plural(chapters.length, "page")})`;
            appPack.message = nt(`${amount} packed${failed.length ? `, ${failed.length} could not be read` : ""}.`, `已打包 ${whole} 章${whole === chapters.length ? "" : `（${chapters.length} 頁）`}${failed.length ? `，${failed.length} 頁讀取失敗` : ""}。`);
        } catch (error) {
            appPack.state = "error";
            appPack.message = error.message || String(error);
        }
        appRender();
    }

    function renderTextExport(list) {
        const rows = foldedCatalog(sortedCatalog());
        const listed = navDirectoryLoaded && rows.length > 1;
        const card = el("section");
        card.className = "cx-book-card open cx-export-card";
        const head = el("div");
        head.className = "cx-book-head";
        const words = el("div");
        words.className = "cx-book-words";
        words.append(Object.assign(el("strong", nt("Novel text for the offline app", "小說文字（離線 App）")), { className: "cx-book-title" }),
            el("small", listed ? nt(`${plural(rows.length, "chapter")} in this book's contents`, `此書目錄共 ${rows.length} 章`)
                : nt("This website's full contents list is not available, so saving starts at the chapter you are reading.", "此網站沒有完整目錄，所以會從目前閱讀的章節開始儲存。")));
        head.append(words);
        const body = el("div");
        body.className = "cx-book-body";
        card.append(head, body);
        const mk = (value, set, label, max) => {
            const box = document.createElement("input");
            box.type = "number"; box.min = "1"; if (max) box.max = String(max); box.value = value; box.setAttribute("aria-label", label);
            box.addEventListener("input", () => set(box.value));
            return box;
        };
        const range = el("div");
        range.className = "cx-chips cx-export-range";
        if (listed) {
            if (!appPack.from) { appPack.from = "1"; appPack.to = String(rows.length); }
            range.append(el("span", nt("Chapters", "章節")), mk(appPack.from, v => { appPack.from = v; }, "from", rows.length), el("span", nt("to", "至")), mk(appPack.to, v => { appPack.to = v; }, "to", rows.length));
        } else {
            if (!appPack.count) appPack.count = "10";
            range.append(el("span", nt("This chapter and the next", "此章與接下來")), mk(appPack.count, v => { appPack.count = v; }, "how many", 300), el("span", nt("chapters", "章")));
        }
        if (appPack.state === "running") textButton(range, nt("Stop", "停止"), () => { appPack.stop = true; }, "chip");
        else textButton(range, nt("Save for offline", "儲存供離線閱讀"), appSaveRun, "primary");
        body.append(range);
        const note = text => body.append(Object.assign(el("p", text), { className: "cx-history-hint" }));
        if (appPack.state === "running") note(nt(`Saving ${appPack.done} of ${appPack.total}…`, `儲存中 ${appPack.done} / ${appPack.total}…`));
        else if (appPack.message) body.append(Object.assign(el("p", appPack.message), { className: appPack.state === "error" ? "cx-history-hint cx-offline-error" : "cx-history-hint" }));
        if (appPack.state === "done" && appPack.file) {
            if (appPack.sent) note(nt("Left for the app: open the app's page in this browser and it will pick the book up.", "已留給 App：在此瀏覽器開啟 App 頁面即會自動匯入。"));
            const row = el("div");
            row.className = "cx-chips";
            textButton(row, nt("Download file", "下載檔案"), () => downloadFile(appPack.file.name, appPack.file.text), "chip");
            body.append(row);
        }
        list.append(card);
        if (!navDirectoryLoaded && !appPack.asked) { appPack.asked = true; navLoadDirectory().then(appRender); }
    }


    // =====================================
    // The offline app's page, seen from Tampermonkey
    // =====================================
    // On the app's own pages the script does not run the reader (the app brings its own copy). It only lends the
    // page what a web page cannot do alone: requests to other websites (Bilibili) and the chapters left in the outbox.

    function appBridgeRun() {
        if (typeof GM_info === "undefined" || !document.querySelector('meta[name="cnr-app"]')) return false;
        const live = new Map();
        const say = (id, event, data = {}, transfer = []) => window.postMessage({ cnrApp: 1, dir: "res", id, event, ...data }, "*", transfer);
        const allowed = url => { try { return /^https:$/.test(new URL(url).protocol); } catch { return false; } };
        window.addEventListener("message", e => {
            const m = e.data;
            if (e.source !== window || !m || m.cnrApp !== 1 || m.dir !== "req") return;
            if (m.op === "hello") return say(m.id, "hello", { version: GM_info?.script?.version || "" });
            if (m.op === "outbox") {
                try { return say(m.id, "outbox", { text: GM_getValue("cnr-outbox-v1", "[]") || "[]" }); } catch { return say(m.id, "outbox", { text: "[]" }); }
            }
            if (m.op === "outbox-clear") {
                try {
                    const left = JSON.parse(GM_getValue("cnr-outbox-v1", "[]") || "[]").filter(p => !m.ids.includes(p.id));
                    GM_setValue("cnr-outbox-v1", JSON.stringify(left));
                } catch { /* nothing to clear */ }
                return say(m.id, "outbox-clear");
            }
            if (m.op === "abort") { live.get(m.id)?.abort?.(); return; }
            if (m.op !== "xhr") return;
            const d = m.details || {};
            if (!allowed(d.url)) return say(m.id, "error", { message: "Only https addresses are allowed" });
            const binary = d.responseType === "arraybuffer" || d.responseType === "blob";
            const reply = (event, r) => {
                live.delete(m.id);
                const data = { status: r?.status || 0, statusText: r?.statusText || "", responseHeaders: r?.responseHeaders || "", finalUrl: r?.finalUrl || d.url };
                if (binary && r?.response instanceof ArrayBuffer) { data.response = r.response; say(m.id, event, data, [r.response]); }
                else { data.responseText = r?.responseText || ""; say(m.id, event, data); }
            };
            try {
                const handle = GM_xmlhttpRequest({
                    method: d.method || "GET", url: d.url, headers: d.headers || {}, data: d.data, timeout: d.timeout || 60000,
                    responseType: binary ? "arraybuffer" : "text",
                    onload: r => reply("load", r), onerror: r => reply("error", r), ontimeout: r => reply("timeout", r), onabort: r => reply("abort", r)
                });
                live.set(m.id, handle);
            } catch (error) { say(m.id, "error", { message: String(error.message || error) }); }
        });
        window.postMessage({ cnrApp: 1, dir: "res", id: 0, event: "ready" }, "*");
        return true;
    }

    function bsDiagnosticText(){return (document.getElementById('cnr-bili-report')?.textContent||'')+'\nRecent events:\n'+bsEvents.join('\n');}
    async function bsFindChapter(results){const d=bsFresh(),track=GM_getValue(BS+'-track',null);if(!track?.cues?.length||track.key!==d?.key){results.textContent='Connect and load subtitles first';return;}results.textContent='Searching full transcript…';await bsYield();const anchor=st.queue[st.index],chapter=anchor?.element?.closest('.cnr-chapter');const items=st.queue.filter(x=>!chapter||x.element?.closest('.cnr-chapter')===chapter);const sample=items.map((x,i)=>({text:x.text,i})).filter(x=>bsNorm(x.text).length>=12);const chosen=[];for(let k=0;k<Math.min(18,sample.length);k++)chosen.push(sample[Math.floor(k*sample.length/Math.min(18,sample.length))]);const hits=[];for(const x of chosen){for(const clause of [x.text,...x.text.split(/[，。！？；：]/u)].filter(t=>bsNorm(t).length>=10)){const found=bsLiteralHits(track,clause);if(found.length===1){hits.push({...found[0],novel:st.queue.indexOf(items[x.i]),matched:clause});break;}}await bsYield();}if(!results.isConnected)return;if(!hits.length){results.textContent='No distinctive exact passage found. Search a phrase or position audio manually.';return;}hits.sort((a,b)=>a.i-b.i);bsShowCandidates(track,hits.filter((h,i,a)=>!i||h.i-a[i-1].i>3),'');}
    setInterval(()=>{if(st.active&&bsOn)bsReport();},1000);
    let bsDiagnostic='', bsEventKey='';
    const bsEvents=[];
    let bsPhraseSeen=null;
    let bsReverseTrack=null, bsReverseTokens=[], bsSeekPending=null, bsSeekSerial=0;
    let bsData=GM_getValue(BS,null), bsIndexed=null, bsBuild=null, bsTrackCache=null;
    function bsFresh(){const d=GM_getValue(BS,null);const mine=!!d&&((d.tab==='offline')===offline.on);return mine&&(d.stamp||0)>=(bsData?.stamp||0)?d:bsData;}
    function bsClock(t){return Number.isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'—';}
    function bsRefreshSource(){if(st.root&&st.root.classList.contains('cnr-bili-active')!==bsOn){st.root.classList.toggle('cnr-bili-active',bsOn);st.root.querySelectorAll('.cnr-bili-ui').forEach(n=>n.bsRefresh?.());}if(bsButton){const label=bsOn?'Bilibili':'TTS';if(bsButton.textContent!==label)bsButton.textContent=label;} }
    function bsGrams(t){const g=new Set();for(let i=1;i<t.length;i++){g.add('c:'+t[i-1].c+t[i].c);if(cfg.biliPinyin!==false)g.add('p:'+t[i-1].p+'/'+t[i].p);}return g;}
    const bsYield=()=>new Promise(r=>setTimeout(r,0));
    async function bsGetIndex(track){if(bsIndexed?.track===track)return bsIndexed;if(bsBuild?.track===track)return bsBuild.promise;const promise=(async()=>{const tokens=[], postings=new Map();let start=performance.now();for(let i=0;i<track.cues.length;i++){const t=bsMemoTokens(track.cues[i].text);tokens.push(t);const grams=bsGrams((tokens[i-1]||[]).slice(-1).concat(t));for(const g of grams){let list=postings.get(g);if(!list)postings.set(g,list=[]);list.push(i);}if(performance.now()-start>8){await bsYield();start=performance.now();}}return {track,tokens,postings};})();bsBuild={track,promise};const result=await promise;if(bsBuild?.promise===promise)bsIndexed=result;return result;}
    let bsLiteralCache=null;
    function bsLiteralHits(track,query){
        const q=bsNorm(query);if(!q)return [];
        if(bsLiteralCache?.track!==track){let text='',starts=[];for(const cue of track.cues){starts.push(text.length);text+=bsNorm(cue.text);}bsLiteralCache={track,text,starts};}
        const {text,starts}=bsLiteralCache,hits=[];let at=-1;
        while((at=text.indexOf(q,at+1))!==-1){let lo=0,hi=starts.length;while(lo+1<hi){const m=(lo+hi)>>1;if(starts[m]<=at)lo=m;else hi=m;}if(!hits.some(h=>h.i===lo))hits.push({i:lo,score:1,rank:1});if(hits.length>=100)break;}
        return hits;
    }
    function bsShowCandidates(track,hits,text){
        if(!document.getElementById('cnr-bili-panel'))bsPanel();
        const panel=document.getElementById('cnr-bili-panel'),results=panel?.querySelector('[data-bs-results]');if(!results)return;
        const query=panel.querySelector('input[type=search]');if(query)query.value=text;
        const details=results.closest('details');if(details)details.open=true;
        const head=el('div');head.className='bs-result-head';head.append(el('strong',hits.length+' matching passage'+(hits.length===1?'':'s')));button(head,'Hide',()=>results.replaceChildren());const list=el('div');list.className='bs-result-list';results.replaceChildren(head,list);
        for(const h of hits.slice(0,12)){const c=track.cues[h.i];if(!c)continue;const card=button(list,'',()=>{if(bsFresh()?.key!==track.key){bsNotice('Video changed — search again');return;}bsSeekSerial++;bsSeekPending={until:Date.now()+8000,time:c.from};bsLast='';bsIndex=-1;if(Number.isInteger(h.novel)&&st.queue[h.novel]){bsCandidateAnchor={index:h.novel,key:track.key,time:c.from,item:st.queue[h.novel]};}bsSeekPending.command=bsCommand('absolute-play',c.from);bsNotice('Seeking to '+bsClock(c.from),true);});card.className='bs-result-card';const meta=el('div');meta.className='bs-result-meta';meta.append(el('strong',bsClock(c.from)),el('small',h.score===1?'Exact text fragment':Math.round(h.score*100)+'% similarity'));card.append(meta);const snippet=el('div');const raw=track.cues.slice(h.i,h.i+3).map(x=>x.text).join('');const needle=bsNorm(h.matched||text);let start=-1,end=-1;if(needle){const offsets=[];let norm='';for(let j=0;j<raw.length;j++){const n=bsNorm(raw[j]);norm+=n;for(let k=0;k<n.length;k++)offsets.push(j);}const pos=norm.indexOf(needle);if(pos>=0){start=offsets[pos];end=offsets[pos+needle.length-1]+1;}}if(start>=0)snippet.append(document.createTextNode(raw.slice(0,start)),el('mark',raw.slice(start,end)),document.createTextNode(raw.slice(end)));else snippet.textContent=raw;card.append(snippet);const context=el('details');context.className='bs-result-context';context.append(el('summary','Surrounding narration'),el('div',track.cues.slice(Math.max(0,h.i-2),h.i+6).map(x=>x.text).join(' · ')));list.append(context);}

    }
    let bsCandidateAnchor=null;
    async function bsSeekSentence(index){
        const serial=++bsSeekSerial;bsSeekPending=null;if(!st.queue.length)return;index=Math.max(0,Math.min(index,st.queue.length-1));const item=st.queue[index];
        bsSeekPending={until:Date.now()+60000,search:true};bsNotice('Searching for selected sentence…',true);const data=await bsAwaitPlayer();if(serial!==bsSeekSerial||!bsOn)return;
        try{if(!data?.player||Date.now()-data.stamp>BS_LIVE_MS)throw Error('The video tab is not answering');const track=bsTrackCache?.key===data.key?bsTrackCache:GM_getValue(BS+'-track',null);if(!track?.cues?.length||track.key!==data.key)throw Error('Subtitles are still loading');bsTrackCache=track;
        const q=bsItem(index);if(q.length<2)throw Error('Sentence too short to identify');bsSeekPending={until:Date.now()+60000,search:true};
        const literal=bsLiteralHits(track,item.text);if(literal.length===1&&q.length>=6){const time=track.cues[literal[0].i].from;bsSeekPending={until:Date.now()+8000,time};bsIndex=index;st.index=index;bsLast='';highlightCurrent();bsNotice('Seeking to '+bsClock(time)+' · exact match',true);bsSeekPending.command=bsCommand('absolute-play',time);return;}
        const ix=await bsGetIndex(track);if(serial!==bsSeekSerial||!bsOn||!st.active)return;
        const votes=new Map();const before=bsItem(index-1),after=bsItem(index+1);for(const g of bsGrams(q)){const list=ix.postings.get(g)||[];const w=1/Math.sqrt(Math.max(1,list.length));for(const i of list)for(let j=Math.max(0,i-5);j<=i;j++)votes.set(j,(votes.get(j)||0)+w);}
        const candidates=[...votes].sort((a,b)=>b[1]-a[1]).slice(0,100).map(x=>x[0]);for(let i=Math.max(0,(data.i||0)-12);i<Math.min(track.cues.length,(data.i||0)+13);i++)candidates.push(i);
        const hits=[];let start=performance.now();for(const i of new Set(candidates.concat(literal.map(h=>h.i)))){if(serial!==bsSeekSerial||!bsOn||!st.active)return;let t=[];for(let j=i;j<Math.min(i+12,track.cues.length);j++){t=t.concat(ix.tokens[j]);if(t.length<q.length*.55)continue;const score=bsScore(q,t);if(score>=(cfg.biliConfidence??75)/100){const pre=ix.tokens.slice(Math.max(0,i-4),i).flat(),post=ix.tokens.slice(j+1,j+5).flat();const ctx=(bsScore(before,pre)+bsScore(after,post))/2;const rank=score+.16*ctx-.08*Math.abs(t.length-q.length)/q.length-(bsIndex>=0?Math.min(.08,Math.abs(track.cues[i].from-data.time)/1800):0);hits.push({i,score,rank});}if(t.length>q.length*1.5+12)break;}if(performance.now()-start>8){await bsYield();start=performance.now();}}
        if(serial!==bsSeekSerial)return;hits.sort((a,b)=>b.rank-a.rank);const best=hits[0],second=hits.find(h=>best&&Math.abs(h.i-best.i)>3);if(!best||second&&best.rank-second.rank<.025){const alternatives=literal.length?literal:hits.filter((h,i,a)=>a.findIndex(x=>Math.abs(x.i-h.i)<=3)===i);if(!alternatives.length){for(const clause of item.text.split(/[，。！？；：、]/u).sort((a,b)=>b.length-a.length)){if(bsNorm(clause).length>=5){alternatives.push(...bsLiteralHits(track,clause));if(alternatives.length)break;}}}if(alternatives.length){bsSeekPending=null;bsNotice('Choose a matching timestamp');bsShowCandidates(track,alternatives.map(h=>({...h,novel:index})),item.text);return;}throw Error('Selected passage not confidently located in this video part');}const time=track.cues[best.i].from;bsSeekPending={until:Date.now()+8000,time};bsIndex=index;st.index=index;bsLast='';highlightCurrent();bsNotice('Seeking to '+bsClock(time)+' · '+Math.round(best.score*100)+'% match',true);bsSeekPending.command=bsCommand('absolute-play',time);
        }catch(e){if(serial===bsSeekSerial){bsSeekPending=null;bsLast='';bsNotice('Seek failed: '+e.message);}}
    }
    let bsWordSpan=null,bsWordLast="",bsVisualCue=null;
    function bsPaintPhrase(item,cue){
        bsWordSpan=null;bsWordLast="";
        clearAlignmentPaint();if(!['phrase','word'].includes(cfg.biliGranularity)||!item||!cue)return;
        const q=bsMemoTokens(cue.text),t=bsMemoTokens(item.text);if(!q.length||!t.length)return;
        const offsets=[];let offset=0;for(const c of item.text){for(const n of bsNorm(c))offsets.push([offset,offset+c.length]);offset+=c.length;}if(offsets.length!==t.length)return;
        let prev=new Float32Array(t.length+1), starts=Array.from({length:t.length+1},(_,i)=>i);
        for(let i=1;i<=q.length;i++){const cur=new Float32Array(t.length+1),next=[0];cur[0]=prev[0]+bsGap(q[i-1]);for(let j=1;j<=t.length;j++){const a=prev[j]+bsGap(q[i-1]),b=cur[j-1]+bsGap(t[j-1]),c=prev[j-1]+bsCost(q[i-1],t[j-1]);cur[j]=Math.min(a,b,c);next[j]=c<=a&&c<=b?starts[j-1]:a<=b?starts[j]:next[j-1];}prev=cur;starts=next;}
        const seen=bsPhraseSeen&&bsPhraseSeen.item===item?bsPhraseSeen:null,before=seen?(seen.from===cue.from?seen.before:seen.from<cue.from?seen.end:0):0;const cost=j=>prev[j]+(before&&starts[j]<before-1?.4+.15*Math.min(before-starts[j],q.length):0);let end=1;for(let j=2;j<=t.length;j++)if(cost(j)<cost(end))end=j;const start=starts[end];if(start>=end||1-prev[end]/q.length<(cfg.biliConfidence??75)/100)return;bsPhraseSeen={item,from:cue.from,end,before};
        bsWordSpan={item,cue,start:offsets[start][0],end:offsets[end-1][1]};if(cfg.biliGranularity==='word'){bsPaintWordNow();return;}const a=offsets[start][0],b=offsets[end-1][1],target=item.element,mark=el('span',item.text.slice(a,b));mark.className='cnr-spoken-word';target.classList.add('cnr-granular','cnr-speaking');paintedElement=target;target.replaceChildren(document.createTextNode(item.text.slice(0,a)),mark,document.createTextNode(item.text.slice(b)));if(cfg.navigation==='paginated'&&cfg.autoPageTurn&&st.playing)followPageCharacter(target,a,b-a);
    }
    async function bsReceive(data){if(data&&bsData&&data.stamp<bsData.stamp)return;bsData=data;if(!bsOn||!st.active||bsBusy)return;if(bsSeekPending){if(Date.now()>bsSeekPending.until){bsSeekPending=null;bsLast='';bsIndex=-1;bsNotice('Seek timed out — following current audio');}else if(bsSeekPending.search||!data||!bsSeekPending.command||data.seekAck!==bsSeekPending.command)return;else {bsSeekPending=null;bsLast='';bsIndex=-1;bsFailures=0;bsNotice('Seek acknowledged at '+bsClock(data.time));if(bsCandidateAnchor?.key===data.key&&Math.abs(data.time-bsCandidateAnchor.time)<5&&st.queue[bsCandidateAnchor.index]===bsCandidateAnchor.item){bsIndex=bsCandidateAnchor.index;}bsCandidateAnchor=null;}}if(data?.player&&Date.now()-data.stamp<45000){st.paused=!!data.paused;st.playing=!data.paused;updatePlayButton();}if(!data||data.error||!data.cue){if(data?.error)bsLast=data.error;return;}if(Date.now()-data.stamp>45000)return;
        const offset=(Number(cfg.biliOffsetMs)||0)/1000;if(offset){const track=bsTrackCache?.key===data.key?bsTrackCache:GM_getValue(BS+'-track',null);if(track?.key===data.key&&track.cues?.length){bsTrackCache=track;const time=data.time+offset;let lo=0,hi=track.cues.length;while(lo<hi){const m=(lo+hi)>>1;if(track.cues[m].from<=time)lo=m+1;else hi=m;}const i=Math.max(0,lo-1);data={...data,i,cue:track.cues[i],context:track.cues.slice(Math.max(0,i-1),i+3)};}}if(bsMemoTokens(data.cue.text).length<4)return;bsVisualCue=data.cue;const changed=data.key!==bsKey;const sig=data.key+':'+data.i;st.paused=!!data.paused;st.playing=!data.paused;updatePlayButton();if(sig===bsLast)return;const old=Number(bsLast.split(':').pop());const global=changed||bsIndex<0||Math.abs(data.i-old)>3||bsFailures>=2;bsKey=data.key;bsLast=sig;bsBusy=true;const serial=bsSeekSerial;
        try{let hit=bsFind(data,global);if(!hit&&!global)hit=bsFind(data,true);if(!hit&&st.next&&(bsIndex>=st.queue.length-12||bsIndex<0&&bsFailures<2)&&!st.loading&&cfg.autoLoad){await loadChapter(st.next);if(!bsOn||!st.active||serial!==bsSeekSerial)return;hit=bsFind(data,true);}if(!hit){bsDiagnostic='No confident match — holding position';bsFailures++;return;}if(!bsOn||!st.active||serial!==bsSeekSerial)return;if(!global&&bsIndex>=0&&Math.abs(hit.i-bsIndex)>40&&bsFailures<2){bsFailures++;bsDiagnostic='Ignoring a distant repeat of this line — holding position';return;}bsFailures=0;bsDiagnostic=Math.round(hit.score*100)+'% · '+st.queue[hit.i].text;bsIndex=hit.i;if(st.index!==hit.i||!st.currentElement){st.index=hit.i;highlightCurrent();}bsPaintPhrase(st.queue[hit.i],data.cue);if(st.next&&cfg.autoLoad&&hit.i>=st.queue.length-8&&!st.loading)loadChapter(st.next);
        }catch(e){bsDiagnostic='Matching error: '+e.message;console.error(e);}finally{bsBusy=false;bsReport();}}
    // Word highlighting inside one subtitle line. The line's start and end are known; the words
    // in between are placed by how long each should take, and then pinned to the narrator's real
    // pauses (heard by the video tab) so a long line never drifts further than one clause.
    function bsTimingParts(text, start, end) {
        const slice = text.slice(start, end), parts = [];
        const segments = typeof Intl.Segmenter === "function"
            ? [...new Intl.Segmenter("zh", { granularity: "word" }).segment(slice)]
            : Array.from(slice).map((segment, index) => ({ segment, index }));
        for (const { segment, index } of segments) {
            const stop = /^[，、；：。！？…,.!?;:\s]+$/u.test(segment);
            if (stop && parts.length) {
                parts[parts.length - 1].pause += /[。！？!?]/u.test(segment) ? 2.4 : 1.1;
                continue;
            }
            // Numbers and Latin letters take longer to say than one character each.
            let weight = 0;
            for (const ch of segment) weight += /[0-9]/.test(ch) ? 1.7 : /[A-Za-z]/.test(ch) ? 1.2 : 1;
            parts.push({ a: start + index, b: start + index + segment.length, weight: Math.max(1, weight), pause: 0 });
        }
        if (!parts.length) parts.push({ a: start, b: end, weight: 1, pause: 0 });
        let total = 0;
        for (const p of parts) { p.x0 = total; total += p.weight; p.xs = total; total += p.pause; p.x1 = total; }
        parts.total = total;
        // The last pause is where the line ends, so only the ones inside can be heard.
        parts.marks = parts.slice(0, -1).filter(p => p.pause);
        return parts;
    }

    // How far through the line's words (in weight) the voice is at this moment.
    function bsPlace(parts, cue, time, pauses, offset) {
        const length = Math.max(0.1, cue.to - cue.from);
        const anchors = [[cue.from, 0]];
        if (pauses?.length && parts.marks.length) {
            const heard = pauses.map(p => [p[0] + offset, p[1] + offset]).filter(p => p[0] > cue.from + 0.2 && p[1] < cue.to - 0.05);
            let next = 0;
            for (const [a, b] of heard) {
                let pick = -1, gap = Infinity;
                for (let k = next; k < parts.marks.length; k++) {
                    const guess = cue.from + parts.marks[k].xs / parts.total * length;
                    if (Math.abs(guess - a) < gap) { gap = Math.abs(guess - a); pick = k; }
                }
                if (pick < 0 || gap > Math.max(0.9, 0.3 * length)) continue;
                const mark = parts.marks[pick], last = anchors[anchors.length - 1];
                if (a <= last[0] || mark.xs < last[1]) continue;
                anchors.push([a, mark.xs], [b, mark.x1]);
                next = pick + 1;
            }
        }
        anchors.push([cue.to, parts.total]);
        const t = Math.max(cue.from, Math.min(cue.to, time));
        for (let i = 1; i < anchors.length; i++) {
            const [t1, x1] = anchors[i - 1], [t2, x2] = anchors[i];
            if (t <= t2) return t2 > t1 ? x1 + (x2 - x1) * (t - t1) / (t2 - t1) : x2;
        }
        return parts.total;
    }

    function bsPaintWordNow() {
        if (!bsOn || !st.active || cfg.biliGranularity !== "word" || !bsWordSpan || bsSeekPending) return;
        const { item, cue, start, end } = bsWordSpan, d = bsData;
        if (!d || bsVisualCue?.from !== cue.from || !item.element?.isConnected) return;
        const offset = (Number(cfg.biliOffsetMs) || 0) / 1000;
        const time = d.time + offset + (d.paused ? 0 : Math.min(1, (Date.now() - d.stamp) / 1000) * (d.rate || 1));
        const parts = bsWordSpan.parts || (bsWordSpan.parts = bsTimingParts(item.text, start, end));
        const x = Math.min(parts.total - 1e-6, bsPlace(parts, cue, time, d.pauses, offset));
        const part = parts.find(p => x < p.x1) || parts[parts.length - 1];
        const a = part.a, b = part.b, key = a + ":" + b;
        if (key === bsWordLast) return;
        bsWordLast = key;
        const target = item.element, mark = el("span", item.text.slice(a, b));
        mark.className = "cnr-spoken-word";
        target.classList.add("cnr-granular", "cnr-speaking");
        paintedElement = target;
        target.replaceChildren(document.createTextNode(item.text.slice(0, a)), mark, document.createTextNode(item.text.slice(b)));
        if (cfg.navigation === "paginated" && cfg.autoPageTurn && st.playing) followPageCharacter(target, a, b - a);
    }


    setInterval(bsPaintWordNow,150);
    GM_addValueChangeListener(BS,(_n,_o,data)=>{if(data&&(data.tab==='offline')!==offline.on)return;bsReceive(data);}); GM_addValueChangeListener(BS+'-track',()=>{bsTrackCache=null;bsIndexed=null;});
    setInterval(()=>{if(bsOn&&st.active)bsReceive(bsFresh());},1000);

})();
