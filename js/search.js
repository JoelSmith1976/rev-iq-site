/**
 * Rev-IQ site search.
 * Adds a magnifying-glass button to the header and a search dialog that
 * queries /search-index.json (built by scripts/build-search-index.py).
 * Shortcuts: "/" or Ctrl/Cmd+K to open, arrow keys to move, Enter to open, Esc to close.
 */
(function () {
  "use strict";
  if (window.__revIqSearch) return;
  window.__revIqSearch = true;

  var INDEX_URL = "/search-index.json";
  var MAX_RESULTS = 12;
  var STOP = { the: 1, and: 1, for: 1, with: 1, your: 1, you: 1, how: 1, what: 1, are: 1, from: 1, into: 1, that: 1, this: 1, of: 1, to: 1, in: 1, on: 1, a: 1, an: 1, is: 1, it: 1, or: 1, at: 1, by: 1 };

  var css = "" +
    ".site-search-btn{display:inline-grid;place-items:center;width:40px;height:40px;flex-shrink:0;border:1px solid rgba(28,25,18,0.16);border-radius:var(--radius-md,10px);background:transparent;color:var(--color-text,#1c1912);cursor:pointer;padding:0;transition:color 160ms ease,border-color 160ms ease,background 160ms ease;order:5}" +
    ".site-search-btn:hover{color:var(--color-primary,#0b6e66);border-color:var(--color-primary,#0b6e66)}" +
    ".site-search-btn:focus-visible{outline:2px solid var(--color-primary,#0b6e66);outline-offset:2px}" +
    ".site-search-btn svg{width:18px;height:18px}" +
    "@media (min-width:921px){.nav > nav[aria-label='Primary']{margin-left:auto}}" +
    "@media (max-width:1180px) and (min-width:921px){.site-search-btn{width:34px;height:34px}}" +
    "@media (max-width:920px){.site-search-btn{order:1;margin-left:auto}.nav > .nav-toggle{order:2}}" +
    ".ss-overlay{position:fixed;inset:0;z-index:100;background:rgba(14,38,36,0.42);backdrop-filter:blur(3px);display:flex;align-items:flex-start;justify-content:center;padding:clamp(1rem,8vh,6rem) 1rem 1rem}" +
    ".ss-overlay[hidden]{display:none}" +
    ".ss-panel{width:min(680px,100%);max-height:min(640px,84vh);display:flex;flex-direction:column;background:var(--color-surface,#fff);border:1px solid var(--color-border,#ddd0b7);border-radius:14px;box-shadow:var(--shadow-lg,0 24px 55px rgba(14,38,36,0.16));overflow:hidden;font-family:var(--font-body,Inter,Arial,sans-serif)}" +
    ".ss-head{display:flex;align-items:center;gap:0.75rem;padding:0.9rem 1rem;border-bottom:1px solid var(--color-divider,#e6dac0)}" +
    ".ss-head svg{width:20px;height:20px;color:var(--color-text-muted,#5c5344);flex-shrink:0}" +
    ".ss-panel .ss-input{flex:1;min-width:0;width:auto;border:0!important;outline:0!important;box-shadow:none!important;border-radius:0;background:transparent!important;font:inherit;font-size:1.05rem;color:var(--color-text,#1c1912);padding:0.35rem 0;margin:0}" +
    ".ss-input::placeholder{color:var(--color-text-faint,#736a53)}" +
    ".ss-input::-webkit-search-cancel-button{display:none}" +
    ".ss-close{border:1px solid var(--color-border,#ddd0b7);background:transparent;border-radius:6px;font:inherit;font-size:0.72rem;color:var(--color-text-muted,#5c5344);padding:0.2rem 0.5rem;cursor:pointer}" +
    ".ss-close:hover{color:var(--color-primary,#0b6e66);border-color:var(--color-primary,#0b6e66)}" +
    ".ss-body{overflow-y:auto;padding:0.4rem}" +
    ".ss-list{list-style:none;margin:0;padding:0}" +
    ".ss-item a{display:block;padding:0.75rem 0.8rem;border-radius:10px;color:inherit;text-decoration:none}" +
    ".ss-item a:hover,.ss-item a[aria-selected='true']{background:var(--color-primary-soft,#dceeea)}" +
    ".ss-meta{display:block;font-size:0.68rem;letter-spacing:0.12em;text-transform:uppercase;font-weight:700;color:var(--color-primary-hover,#084f49);margin-bottom:0.2rem}" +
    ".ss-title{display:block;font-family:var(--font-display,'Space Grotesk',Inter,sans-serif);font-weight:600;font-size:1rem;line-height:1.35;color:var(--color-text,#1c1912)}" +
    ".ss-snip{display:block;margin-top:0.25rem;font-size:0.86rem;line-height:1.5;color:var(--color-text-muted,#5c5344);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
    ".ss-paid{display:inline-block;margin-left:0.5rem;padding:0.05rem 0.45rem;border-radius:999px;background:var(--color-accent-soft,#f5e6c4);color:var(--color-accent-hover,#8a5c0b);letter-spacing:0.08em}" +
    ".ss-note{display:block;margin-top:0.35rem;font-size:0.8rem;font-weight:600;color:var(--color-accent-hover,#8a5c0b)}" +
    ".ss-item mark{background:var(--color-accent-soft,#f5e6c4);color:inherit;border-radius:3px;padding:0 1px}" +
    ".ss-msg{padding:1.1rem 0.9rem;font-size:0.92rem;color:var(--color-text-muted,#5c5344);line-height:1.55}" +
    ".ss-msg a{color:var(--color-primary,#0b6e66);font-weight:600}" +
    ".ss-sugg{display:flex;flex-wrap:wrap;gap:0.45rem;margin-top:0.7rem}" +
    ".ss-sugg button{border:1px solid var(--color-border,#ddd0b7);background:var(--color-bg,#f5efe4);border-radius:999px;padding:0.3rem 0.75rem;font:inherit;font-size:0.82rem;color:var(--color-text,#1c1912);cursor:pointer}" +
    ".ss-sugg button:hover{border-color:var(--color-primary,#0b6e66);color:var(--color-primary,#0b6e66)}" +
    ".ss-foot{display:flex;justify-content:space-between;gap:1rem;padding:0.55rem 1rem;border-top:1px solid var(--color-divider,#e6dac0);font-size:0.72rem;color:var(--color-text-faint,#736a53)}" +
    ".ss-foot kbd{font:inherit;border:1px solid var(--color-border,#ddd0b7);border-radius:4px;padding:0 0.3rem;background:var(--color-bg,#f5efe4)}" +
    "@media (max-width:600px){.ss-overlay{padding:0}.ss-panel{max-height:100%;height:100%;border-radius:0;border:0}.ss-foot .ss-keys{display:none}}" +
    "body.ss-open{overflow:hidden}";

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>';
  var SUGGEST = ["Pricing", "Churn", "Pipeline", "Onboarding", "AI strategy", "Fractional CRO"];

  var docs = null, loading = null, overlay, input, list, body, results = [], active = -1, lastFocus = null, trackTimer = null;

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2018\u2019]/g, "'");
  }
  function tokens(q) {
    return norm(q).split(/[^a-z0-9$%]+/).filter(function (t) { return t && (t.length > 1 || /\d/.test(t)) && !STOP[t]; });
  }
  function esc(s) {
    return s.replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function load() {
    if (docs) return Promise.resolve(docs);
    if (loading) return loading;
    loading = fetch(INDEX_URL, { credentials: "same-origin" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        docs = (j.docs || []).map(function (d) {
          d._t = norm(d.t); d._h = norm(d.h); d._d = norm(d.d); d._b = norm(d.b); d._s = norm(d.s);
          return d;
        });
        return docs;
      })
      .catch(function (e) { loading = null; throw e; });
    return loading;
  }

  function countHits(text, t, prefix) {
    var re = new RegExp("(^|[^a-z0-9])" + reEsc(t) + (prefix ? "" : "(?![a-z0-9])"), "g");
    var m = text.match(re);
    return m ? m.length : 0;
  }

  function search(q) {
    var ts = tokens(q);
    if (!ts.length) return [];
    var phrase = norm(q).trim();
    var out = [];
    docs.forEach(function (d) {
      var score = 0, all = true;
      ts.forEach(function (t, i) {
        var prefix = i === ts.length - 1 || t.length > 3;
        var tt = countHits(d._t, t, prefix), hh = countHits(d._h, t, prefix), dd = countHits(d._d, t, prefix), bb = countHits(d._b, t, prefix), ss = countHits(d._s, t, prefix);
        var s = tt * 14 + hh * 5 + dd * 4 + Math.min(bb, 8) + ss * 3;
        if (!s) all = false;
        score += s;
      });
      if (!all) return;
      if (ts.length > 1 && phrase.length > 3) {
        if (d._t.indexOf(phrase) > -1) score += 30;
        else if (d._h.indexOf(phrase) > -1 || d._d.indexOf(phrase) > -1) score += 12;
        else if (d._b.indexOf(phrase) > -1) score += 5;
      }
      out.push({ d: d, score: score, ts: ts });
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, MAX_RESULTS);
  }

  function highlight(text, ts) {
    var safe = esc(text);
    var parts = ts.slice().sort(function (a, b) { return b.length - a.length; }).map(reEsc);
    if (!parts.length) return safe;
    return safe.replace(new RegExp("(^|[^A-Za-z0-9])(" + parts.join("|") + ")", "gi"), function (m, pre, w) {
      return pre + "<mark>" + w + "</mark>";
    });
  }

  function snippet(d, ts) {
    var nd = d._d;
    if (ts.some(function (t) { return nd.indexOf(t) > -1; }) || !d.b) return d.d || d.b.slice(0, 180);
    var idx = -1;
    ts.some(function (t) { idx = d._b.indexOf(t); return idx > -1; });
    if (idx < 0) return d.d || d.b.slice(0, 180);
    var start = Math.max(0, idx - 70);
    var s = d.b.slice(start, start + 200);
    if (start > 0) s = "…" + s.replace(/^\S*\s/, "");
    return s.replace(/\s\S*$/, "") + "…";
  }

  function setActive(i) {
    var items = list.querySelectorAll(".ss-opt");
    if (!items.length) { active = -1; input.removeAttribute("aria-activedescendant"); return; }
    active = (i + items.length) % items.length;
    items.forEach(function (el, n) { el.setAttribute("aria-selected", n === active ? "true" : "false"); });
    input.setAttribute("aria-activedescendant", items[active].id);
    items[active].scrollIntoView({ block: "nearest" });
  }

  function track(q, n) {
    clearTimeout(trackTimer);
    trackTimer = setTimeout(function () {
      if (typeof window.gtag === "function" && q.length > 1) window.gtag("event", "search", { results: n, query_length: q.length, zero_results: n === 0 }); // no typed text to GA4 (M-005)
    }, 1200);
  }

  function message(html) {
    list.innerHTML = "";
    var m = body.querySelector(".ss-msg");
    if (!m) { m = document.createElement("div"); m.className = "ss-msg"; body.appendChild(m); }
    m.innerHTML = html;
    m.hidden = false;
    m.querySelectorAll("[data-q]").forEach(function (b) {
      b.addEventListener("click", function () { input.value = b.getAttribute("data-q"); run(); input.focus(); });
    });
  }
  function suggestions() {
    return '<div class="ss-sugg">' + SUGGEST.map(function (s) { return '<button type="button" data-q="' + esc(s) + '">' + esc(s) + "</button>"; }).join("") + "</div>";
  }

  function render(q) {
    var m = body.querySelector(".ss-msg");
    if (!q.trim()) { message("Search Rev-IQ's resources, insights, AI Skills and tools. Try:" + suggestions()); return; }
    results = search(q);
    track(q.trim(), results.length);
    if (!results.length) {
      message("No results for “" + esc(q.trim()) + "”. Try a broader word, browse the <a href=\"/resources\">Resource Library</a> or <a href=\"/insights\">Insights</a>, or try:" + suggestions());
      return;
    }
    if (m) m.hidden = true;
    list.innerHTML = results.map(function (r, i) {
      var d = r.d;
      return '<li class="ss-item" role="presentation"><a class="ss-opt" role="option" id="ss-opt-' + i + '" aria-selected="false" href="' + esc(d.u) + '" tabindex="-1">' +
        '<span class="ss-meta">' + esc(d.s) + (d.p ? '<span class="ss-paid">Paid</span>' : "") + "</span>" +
        '<span class="ss-title">' + highlight(d.t, r.ts) + "</span>" +
        '<span class="ss-snip">' + highlight(snippet(d, r.ts), r.ts) + "</span>" +
        (d.p ? '<span class="ss-note">Paid product (' + esc(d.p) + "). Purchase required to access the content.</span>" : "") +
        "</a></li>";
    }).join("");
    setActive(0);
  }

  function run() {
    var q = input.value;
    if (docs) { render(q); return; }
    message("Loading…");
    load().then(function () { render(input.value); }).catch(function () {
      message("Search isn't available right now. Browse the <a href=\"/resources\">Resource Library</a> or <a href=\"/insights\">Insights</a> instead.");
    });
  }

  function build() {
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    overlay = document.createElement("div");
    overlay.className = "ss-overlay";
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="ss-panel" role="dialog" aria-modal="true" aria-label="Search Rev-IQ">' +
        '<div class="ss-head">' + ICON +
          '<input class="ss-input" type="search" placeholder="Search articles, topics and tools" autocomplete="off" spellcheck="false" ' +
          'role="combobox" aria-expanded="true" aria-controls="ss-list" aria-autocomplete="list" aria-label="Search the Rev-IQ site">' +
          '<button class="ss-close" type="button" aria-label="Close search">Esc</button>' +
        "</div>" +
        '<div class="ss-body"><ul class="ss-list" id="ss-list" role="listbox" aria-label="Search results"></ul></div>' +
        '<div class="ss-foot"><span class="ss-keys"><kbd>↑</kbd> <kbd>↓</kbd> to move · <kbd>Enter</kbd> to open</span><span>Rev-IQ Advisory</span></div>' +
      "</div>";
    document.body.appendChild(overlay);
    input = overlay.querySelector(".ss-input");
    list = overlay.querySelector(".ss-list");
    body = overlay.querySelector(".ss-body");

    overlay.addEventListener("mousedown", function (e) { if (e.target === overlay) close(); });
    overlay.querySelector(".ss-close").addEventListener("click", close);
    input.addEventListener("input", run);
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
      else if (e.key === "Enter") {
        var a = list.querySelector(".ss-opt[aria-selected='true']");
        if (a) { e.preventDefault(); window.location.href = a.getAttribute("href"); }
      }
    });
    overlay.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
      if (e.key === "Tab") { e.preventDefault(); input.focus(); }
    });
  }

  function open() {
    if (!overlay) build();
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add("ss-open");
    document.body.classList.remove("nav-open");
    input.focus();
    input.select();
    run();
  }
  function close() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    document.body.classList.remove("ss-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function addButton() {
    var nav = document.querySelector("header .nav");
    if (!nav || nav.querySelector(".site-search-btn")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "site-search-btn";
    btn.setAttribute("aria-label", "Search the site");
    btn.title = "Search (press /)";
    btn.innerHTML = ICON;
    btn.addEventListener("click", open);
    btn.addEventListener("mouseenter", function () { load().catch(function () {}); }, { once: true });
    var toggle = nav.querySelector(".nav-toggle");
    nav.insertBefore(btn, toggle || null);
    if (!overlay) {
      var style = document.createElement("style");
      style.textContent = css;
      document.head.appendChild(style);
      css = "";
    }
  }

  document.addEventListener("keydown", function (e) {
    var t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); open(); }
    else if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); open(); }
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addButton);
  else addButton();
})();
