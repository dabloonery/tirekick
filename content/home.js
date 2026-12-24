// Tirekick: the Home tab in the panel. What's been kept in this browser (alerts on saved things,
// a few numbers, paid AI spending when there is any), plus a short checklist for a first visit.
// It reads storage and draws; nothing is sent anywhere. Everything from storage goes in through
// textContent (titles come from web pages and from restored backups).
//
//   const home = TKHome.mount(box, { send, getMode, isShown, onAlerts });
//   home.refresh()  draws it again from storage
//   home.seen()     marks the alerts as seen, when Home is what's on screen (isShown())

(() => {
  const TKShared = window.TKShared;
  if (!TKShared || window.TKHome) return;
  const { itemUrl, searchUrl, dropped, alerts: alertsOf } = TKShared;

  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    if (tag === "input" || tag === "textarea") el.autocomplete = "off"; // no browser box of past entries over ours
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (v != null && v !== false) el.setAttribute(k, v === true ? "" : v);
    }
    kids.flat().forEach((k) => k != null && k !== false && el.append(k instanceof Node ? k : document.createTextNode(String(k))));
    return el;
  };

  const money = (n) => (n == null ? "" : `$${Number.isInteger(n) || Math.abs(n) >= 100 ? Math.round(n) : n.toFixed(2)}`);
  const spendMoney = (n) => (n > 0 && n < 0.01 ? "<$0.01" : `$${n.toFixed(2)}`);
  // An axis label keeps the digits the value needs: half of $0.05 is $0.025, not "$0.03".
  const tickMoney = (n) => `$${n >= 1 ? +n.toFixed(2) : +n.toFixed(3)}`;
  const dayFmt = (t) => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const ago = (t) => {
    if (!t) return "never";
    const d = Math.floor((Date.now() - t) / 864e5);
    return d <= 0 ? "today" : d === 1 ? "yesterday" : d < 30 ? `${d} days ago` : dayFmt(t);
  };
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : /(?:s|sh|ch|x)$/.test(w) ? "es" : "s"}`;
  const MODEL_NAMES = { "claude-opus-5-5": "Opus 5.5", "claude-sonnet-5-5": "Sonnet 5.5", "claude-haiku-5-5": "Haiku 5.5", "claude-haiku-4-5": "Haiku 4.5" };
  const modelName = (id) => MODEL_NAMES[id] || id;

  function mount(box, { send, go = () => {}, isShown = () => true, onAlerts = () => {}, signal, withNews = true }) {
    let D = null; // the stored data last drawn
    let lastAlerts = [];
    const root = h("div", { class: "hm" });
    box.append(root);
    // The update card, on top of Home (Tirekick's own page puts it at the top of the page instead: withNews false).
    const newsBox = h("div", {});
    const newsCard = withNews ? news(newsBox, { send, isShown, signal }) : null;

    // ---------- chart tooltip: one, shared by the columns; the table view carries the same numbers ----------
    const tip = h("div", { class: "hm-tip", "aria-hidden": "true" });
    const showTip = (col, value, label) => {
      const chart = col.closest(".hm-chart");
      tip.replaceChildren(h("b", {}, value), label);
      const c = chart.getBoundingClientRect();
      const r = col.getBoundingClientRect();
      tip.style.left = `${Math.min(Math.max(r.left - c.left + r.width / 2, 50), c.width - 50)}px`;
      tip.style.top = `${r.top - c.top - 4}px`;
      chart.append(tip);
      tip.classList.add("show");
    };
    const hideTip = () => tip.classList.remove("show");

    // ---------- sections ----------
    const link = (href, text, extra = {}) => h("a", { href, target: "_blank", rel: "noopener", ...extra }, text);
    const itemHref = (k) => TKShared.savedItemUrl(k, D.saved[k]);

    function start(d) {
      // Ticked once the AI is on and set up: a key kept from before, with the AI turned off, isn't this step done.
      const keyed = d.useAI === true && (d.provider === "ollama" || (d.provider === "openai" && !!d.oaiModel) || (d.provider === "anthropic" && !!d.hasKey));
      // For buyers and for sellers (2026-12-08 review): a seller who never searches still has a first step, and a
      // find on the workbench (Sell something, the flip check) counts. Pinning comes first where the browser can tell.
      const sites = TKSites.inUse().map((s) => s.name);
      const steps = [
        d.pinned == null ? null : { done: d.pinned, title: "Pin Tirekick to your toolbar", text: "Your browser hides new extensions under the puzzle-piece icon by the address bar: open it and press the pin next to Tirekick. Its icon then opens this page from any site, and the panel on a store page." },
        { done: Object.keys(d.listingMemory).length > 0, title: "Look at a search", text: `Search ${sites.join(" or ")}. Tirekick marks likely scams and odd prices on the cards as they load, and the panel shows the typical price from recent eBay sales (sign in to eBay in this browser first: eBay only shows sold prices to people who are signed in).`, acts: TKSites.inUse().map((s) => link(s.home, s.name, { class: "hm-btn" })) },
        { done: Object.keys(d.finds).length > 0, title: "Sell something", text: "Sell something, on Tirekick's page, gives what to ask from what it sold for on eBay, then List on eBay or Marketplace fills in the store's form.", acts: [h("button", { class: "hm-btn", onclick: () => send("openHome", { sell: "" }).catch(() => {}) }, "Sell something")] },
        { done: Object.keys(d.saved).length + Object.keys(d.savedSearches).length > 0, title: "Save a listing or a search", text: "Hover a card and press Save, or use Save search in the panel. Price drops show up here and as a number on the toolbar icon." },
        { done: keyed, title: "Add AI scores (optional)", text: "Scan scores every listing on a search and says why, and Analyze reads one listing in full. Use any AI service you have a key for, or a free model on your own computer.", acts: [h("button", { class: "hm-btn", onclick: () => send("openOptions", { section: "model" }).catch(() => {}) }, "Open settings")] },
      ].filter(Boolean);
      const n = steps.filter((s) => s.done).length;
      const show = !d.startHidden && n < steps.length;
      if (!show) {
        return n === steps.length || !d.startHidden ? null : h("div", { class: "hm-foot" }, h("button", { class: "hm-btn", onclick: () => chrome.storage.local.set({ startHidden: false }) }, "Show getting started"));
      }
      return h("section", { class: "hm-sec" },
        h("h3", {}, "Getting started", h("span", { class: "hm-grow" }), h("span", { class: "hm-count" }, `${n} of ${steps.length}`), h("button", { class: "hm-btn small", onclick: () => chrome.storage.local.set({ startHidden: true }) }, "Hide")),
        h("div", { class: "hm-bar", "aria-hidden": "true" }, h("i", { style: `width:${(n / steps.length) * 100}%` })),
        h("ol", { class: "hm-steps" }, ...steps.map((s, i) =>
          h("li", { class: s.done ? "done" : "" }, h("span", { class: "num" }, s.done ? "✓" : String(i + 1)), h("div", {}, h("b", {}, s.title), s.done ? null : h("span", { class: "hm-hint" }, s.text), s.done || !s.acts ? null : h("div", { class: "acts" }, s.acts)))
        ))
      );
    }

    // A site whose pages Tirekick last couldn't read (it changed its layout), until a page of it reads fine
    // again. Kept for a week: after that it's old news either way.
    function health(d) {
      const bad = Object.entries(d.siteHealth || {}).filter(([, r]) => r?.bad > (r.ok || 0) && Date.now() - r.bad < 7 * 864e5 && typeof r.note === "string");
      if (!bad.length) return null;
      return h("section", { class: "hm-sec" }, h("h3", {}, "A site changed"),
        ...bad.map(([, r]) => h("p", { class: "hm-empty" }, `${r.note} Seen ${ago(r.bad)}. Updating Tirekick usually fixes this; if it doesn't, use Copy a page report in the panel on that page and send what it copies.`)));
    }

    // The last price lookup found you signed out of eBay, which then shows no sold prices: typical prices, "Too cheap?"
    // and the offer help all wait on it. Until a lookup gets through again (lib/sold.js), for up to a month.
    function signin(d) {
      if (!(d.soldSignedOut > 0) || Date.now() - d.soldSignedOut > 30 * 864e5) return null;
      return h("section", { class: "hm-sec" }, h("h3", {}, "Sign in to eBay for prices"),
        h("p", { class: "hm-empty" }, `eBay only shows what things sold for when you're signed in, and your last price lookup (${ago(d.soldSignedOut)}) found this browser signed out. Typical prices, “Too cheap?” and the offer help all come from those sales. Tirekick never sees your eBay password: you sign in on eBay's own page.`),
        h("div", { class: "acts" }, link(TKSold.SIGNIN_URL, "Sign in to eBay", { class: "hm-btn" })));
    }

    // eBay or Facebook that the browser won't let Tirekick read (Firefox's add-on settings can take them away, and
    // Chrome's site access can hold them back), so nothing shows there. On Tirekick's own page the button asks the
    // browser again, right in the click; in a store page's panel, which can't ask, it opens that page.
    function blocked(d) {
      if (!d.blocked.length) return null;
      const names = d.blocked.map((s) => s.name).join(" and ");
      const canAsk = !!chrome.permissions?.request;
      const ask = () => {
        chrome.permissions.request({ origins: d.blocked.flatMap((s) => s.origins) }).catch(() => false).then(() => refresh());
      };
      return h("section", { class: "hm-sec" }, h("h3", {}, `Tirekick can't read ${names}`),
        h("p", { class: "hm-empty" }, `The browser isn't letting Tirekick read ${names} pages, so it shows nothing there. That's set in the browser's settings for Tirekick (site access, or the add-on's permissions in Firefox).`),
        h("div", { class: "acts" }, canAsk
          ? h("button", { class: "hm-btn", onclick: ask }, "Allow again")
          : h("button", { class: "hm-btn", onclick: () => send("openHome").catch(() => {}) }, "Open Tirekick to allow it")));
    }

    // Once, after the update that split "Mark cards before you scan": it was off here, which also took the scam
    // marks off the cards while likely scams stayed grayed out, so the scam marks came back on.
    function marksBack(d) {
      if (!d.marksBack) return null;
      return h("section", { class: "hm-sec" }, h("h3", {}, "Scam marks are back on cards"),
        h("p", { class: "hm-empty" }, "You had turned off marks on cards. Scam warnings show on them again, so a grayed-out listing says why. Price marks and the other marks stay off; settings has a switch for each."),
        h("div", { class: "acts" },
          h("button", { class: "hm-btn", onclick: () => chrome.storage.local.remove("marksBack") }, "Got it"),
          h("button", { class: "hm-btn", onclick: () => send("openOptions", { section: "filters" }).catch(() => {}) }, "Open settings")));
    }

    // "Check my saved searches" (Brief 1): opens each saved search in a tab, one at a time, so its listings are read
    // and marked as when you open it yourself. First press says what it will do (and what a scan would cost),
    // the second starts it. checkNote stays across redraws.
    let checkNote = null; // null, { ask: text }, or { said: text }
    function checkButton(d) {
      const n = Math.min(12, Object.keys(d.savedSearches).length);
      if (!n) return null;
      const ask = async () => {
        const s = await send("getSettings").catch(() => ({}));
        const scans = s.autoScan && s.useAI === true;
        const listings = Object.values(d.savedSearches).slice(0, 12).reduce((t, r) => t + (r?.n || 20), 0);
        const cost = scans && s.provider !== "ollama" && s.scanRate > 0 ? listings * s.scanRate : 0;
        checkNote = { ask: `Opens your ${plural(n, "saved search")} in tabs, one at a time, each once the one before has been read. ${scans ? `Each is scanned automatically as it opens${cost ? `, about $${cost < 0.01 ? "0.01" : cost.toFixed(2)} in all at most` : ""}.` : "Each gets its typical price and marks, as when you open it."} Great finds show up here.` };
        refresh();
      };
      const run = async () => {
        const r = await send("checkSavedSearches").then((x) => ({ ok: true, x }), (e) => ({ ok: false, e }));
        checkNote = { said: r.ok ? `Opening ${plural(r.x?.n || n, "saved search")}, one at a time.` : String(r.e?.message || r.e) };
        refresh();
      };
      if (checkNote?.ask) return h("div", { class: "hm-check" }, h("p", { class: "hm-empty" }, checkNote.ask), h("div", { class: "acts" }, h("button", { class: "hm-btn", onclick: run }, "Start"), h("button", { class: "hm-btn", onclick: () => ((checkNote = null), refresh()) }, "Cancel")));
      // A run the monthly budget stopped partway (background's checkEnd), for a day or until the next run.
      const end = d.checkEnd?.why === "budget" && Date.now() - d.checkEnd.at < 864e5 ? d.checkEnd : null;
      const said = end ? `Opened ${end.opened} of ${plural(end.of, "saved search")}: this month's AI budget ran out, so the rest weren't opened. Raise it in settings (AI spending) to check them.` : checkNote?.said;
      return h("div", { class: "hm-check" }, h("button", { class: "hm-btn", onclick: ask, title: "Opens each saved search in a tab you can see, one after another. Nothing is checked in the background." }, "Check my saved searches"), said ? h("small", {}, ` ${said}`) : null);
    }
    function greatRow(a) {
      const g = a.top;
      const href = TKShared.safeUrl(g.u) || searchUrl(D.savedSearches[a.key] || {});
      const price = g.p != null ? `${money(g.p)}${g.ref > 0 ? `, typical ${money(g.ref)}` : ""}` : "";
      return h("div", { class: `hm-alert${a.isNew ? " new" : ""}` }, h("span", { class: "hm-tag" }, a.isNew ? "New" : "Great deal"), h("div", { class: "t" }, link(href, g.t || `“${a.title}”`), h("small", {}, `${price ? `${price}, ` : ""}on your “${a.title}” search, ${ago(a.when)}${a.n > 1 ? ` (${a.n} this week)` : ""}`)));
    }
    function alertsSection(list) {
      const rows = list.length
        ? list.map((a) =>
            a.kind === "great" ? greatRow(a)
            : a.kind === "drop"
              ? h("div", { class: `hm-alert${a.isNew ? " new" : ""}` }, h("span", { class: "hm-tag" }, a.isNew ? "New" : "Cheaper"), h("div", { class: "t" }, link(itemHref(a.key), D.saved[a.key]?.t || itemHref(a.key)), h("small", {}, h("span", { class: "down" }, `↓ ${money(a.from - a.now)}`), ` since you saved it: ${money(a.from)} → ${money(a.now)}`)))
              : h("div", { class: `hm-alert${a.isNew ? " new" : ""}` }, h("span", { class: "hm-tag" }, a.isNew ? "New" : "At your price"), h("div", { class: "t" }, link(searchUrl(D.savedSearches[a.key] || {}), `“${a.title}”`), h("small", {}, `${plural(a.n, "listing")} at your ${money(a.deal)} when you last looked, ${ago(a.when)}`)))
          )
        : [h("div", { class: "hm-empty", title: "Checked when those listings are on your screen, never in the background" }, "Nothing new. Saved listings that get cheaper, and saved searches with a great deal or listings at your price, show up here.")];
      // empty and nothing to check: the popup leaves it out (hub.html .is-empty); the panel and the tab show it
      const check = checkButton(D);
      return h("section", { class: `hm-sec${!list.length && !check ? " is-empty" : ""}` }, h("h3", {}, "Since you last looked"), h("div", { class: "hm-alerts" }, rows), check);
    }

    function numbers(d) {
      const savedRows = Object.values(d.saved);
      const cheaper = savedRows.filter(dropped);
      const off = cheaper.reduce((s, r) => s + (r.p0 - r.p), 0);
      const searches = Object.values(d.savedSearches);
      const atPrice = searches.reduce((s, r) => s + (r?.deals > 0 ? r.deals : 0), 0);
      const tiles = [
        ["Saved listings", savedRows.length],
        ["Price drops", cheaper.length ? money(off) : "$0", cheaper.length ? `across ${plural(cheaper.length, "saved listing")}` : "since you saved them"],
        ["Saved searches", searches.length],
        ["At your price", atPrice, "across your saved searches, last time you looked"],
      ];
      const nodes = tiles.map(([label, value, note]) => h("button", { class: "hm-tile", onclick: () => go("saved"), title: "Open Saved" }, h("span", {}, label), h("b", {}, String(value)), note ? h("small", {}, note) : null));
      const none = !savedRows.length && !searches.length;
      return h("section", { class: `hm-sec${none ? " is-empty" : ""}` }, h("h3", {}, "At a glance"), h("div", { class: "hm-tiles" }, nodes));
    }

    function spend(d) {
      const days = [];
      for (let i = 29; i >= 0; i--) {
        const t = new Date(Date.now() - i * 864e5);
        const key = TKShared.localDay(t);
        days.push({ key, t: t.getTime(), usd: d.usage.days?.[key]?.usd || 0, calls: d.usage.days?.[key]?.calls || 0 });
      }
      const total = days.reduce((s, x) => s + x.usd, 0);
      const head = h("h3", {}, "Spent on paid AI, 30 days", h("span", { class: "hm-grow" }), total > 0 ? h("span", { class: "hm-count" }, spendMoney(total)) : null);
      if (!total) return null; // nothing to show; the footer and settings say what's free
      const max = Math.max(...days.map((x) => x.usd));
      const nice = (m) => { const p = 10 ** Math.floor(Math.log10(m)); const f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; };
      const top = nice(max);
      const peak = days.findIndex((x) => x.usd === max);
      const cols = days.map((x, i) => {
        // A column per day shows its numbers on hover; the keyboard and screen readers get them from Table view.
        const col = h("span", { class: `col${i === peak ? " peak" : ""}`, "aria-hidden": "true" }, h("i", { style: `height:${(x.usd / top) * 100}%` }));
        col.addEventListener("pointerenter", () => showTip(col, spendMoney(x.usd), `${dayFmt(x.t)}, ${plural(x.calls, "call")}`));
        col.addEventListener("pointerleave", hideTip);
        return col;
      });
      const grid = [0.5, 1].map((f) => h("div", { class: "grid", style: `bottom:${f * 100}%` }));
      const ticks = [0.5, 1].map((f) => h("span", { class: "ylab", style: `bottom:${f * 100}%`, "aria-hidden": "true" }, tickMoney(top * f)));
      const models = {};
      for (const [day, v] of Object.entries(d.usage.days || {})) if (days.some((x) => x.key === day)) for (const [id, mv] of Object.entries(v.models || {})) (models[id] ||= { usd: 0, calls: 0 }), (models[id].usd += mv.usd), (models[id].calls += mv.calls);
      return h("details", { class: "hm-sec hm-fold" },
        h("summary", {}, head),
        h("div", { class: "hm-chart" }, h("div", { class: "plot", role: "img", "aria-label": `Spend per day for the last 30 days: ${spendMoney(total)} in all, the most ${spendMoney(max)} on ${dayFmt(days[peak].t)}. Table view below lists each day.` }, ...grid, ...ticks, ...cols), h("div", { class: "xaxis", "aria-hidden": "true" }, h("span", {}, dayFmt(days[0].t)), h("span", {}, `Peak ${spendMoney(max)}, ${dayFmt(days[peak].t)}`), h("span", {}, "Today"))),
        h("details", { class: "hm-table" }, h("summary", {}, "Table view"), h("table", {}, h("thead", {}, h("tr", {}, h("th", {}, "Day"), h("th", { class: "n" }, "Calls"), h("th", { class: "n" }, "Estimated cost"))), h("tbody", {}, ...days.filter((x) => x.usd > 0 || x.calls > 0).reverse().map((x) => h("tr", {}, h("td", {}, dayFmt(x.t)), h("td", { class: "n" }, String(x.calls)), h("td", { class: "n" }, spendMoney(x.usd))))))),
        h("p", { class: "hm-hint" }, Object.entries(models).sort((a, b) => b[1].usd - a[1].usd).map(([id, v]) => `${modelName(id)} ${spendMoney(v.usd)} (${plural(v.calls, "call")})`).join(" · "), " · estimated from token counts at list price, not your real balance.")
      );
    }

    // A build loaded from the folder says "-dev" (manifest version_name, which the store zip leaves out) and when it
    // was loaded, so one test build can be told from the next while the version stays put until the upload.
    function footer() {
      const m = chrome.runtime.getManifest();
      const dev = m.version_name && m.version_name !== m.version;
      const at = dev && D?.loadedAt > 0 ? new Date(D.loadedAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "";
      return h("div", { class: "hm-foot" }, h("span", {}, `Version ${m.version_name || m.version}${at ? `, loaded ${at}` : ""}`), h("button", { class: "hm-btn small", onclick: () => send("openOptions").catch(() => {}) }, "Settings, backup and restore"));
    }

    // ---------- load and draw ----------
    let refresh = async function () {
      const d = await chrome.storage.local.get({
        provider: "anthropic", oaiModel: "",
        saved: {}, savedSearches: {}, listingMemory: {}, usage: { days: {} }, stats: {}, alertsAck: {}, startHidden: false, siteHealth: {}, marksBack: false, useAI: false, loadedAt: 0, checkEnd: null, finds: {}, soldSignedOut: 0,
      });
      // The API key stays in the background script; the page only learns whether there is one.
      d.hasKey = await send("getSettings").then((s) => !!s.hasKey).catch(() => false);
      d.blocked = await send("blockedSites").then((x) => (Array.isArray(x) ? x : [])).catch(() => []);
      d.pinned = await send("isPinned").then((x) => (typeof x?.pinned === "boolean" ? x.pinned : null)).catch(() => null);
      if (!d.finds || typeof d.finds !== "object") d.finds = {};
      D = d;
      const list = alertsOf(d.saved, d.savedSearches, d.alertsAck);
      lastAlerts = list;
      onAlerts(list.filter((a) => a.isNew).length);
      // What's new comes first: it's why you'd come back. Getting started follows while you're new to it;
      // the numbers lead to the lists behind them; paid AI spending, if any, folds away at the end.
      const first = list.length ? [alertsSection(list), start(d)] : [start(d), alertsSection(list)];
      root.replaceChildren(...[newsCard && newsBox, blocked(d), signin(d), health(d), marksBack(d), ...first, numbers(d), spend(d), footer()].filter(Boolean));
      newsCard?.refresh().catch(() => {});
      return list;
    }

    // Looking at Home is how you see the alerts, so it marks them seen (the toolbar number goes away).
    // Only while Home is what's on screen: a panel left open on another page doesn't count as looking.
    // What you were shown stays marked "New" until the next change.
    async function seen() {
      newsCard?.seen();
      if (!isShown() || !lastAlerts.some((a) => a.isNew)) return;
      const alertsAck = Object.fromEntries(lastAlerts.map((a) => [a.id, a.value]));
      await chrome.storage.local.set({ alertsAck });
    }

    // The number on the Home tab, from the three small records it depends on (not the whole of storage).
    async function count() {
      const d = await chrome.storage.local.get({ saved: {}, savedSearches: {}, alertsAck: {} });
      onAlerts(alertsOf(d.saved, d.savedSearches, d.alertsAck).filter((a) => a.isNew).length);
    }

    // Stay current while it's on screen (a scan or a save in another tab changes these), without marking anything
    // new as seen. Out of sight it only keeps the tab's number current and is drawn again when it's next shown:
    // the listing memory changes every time a page loads more listings, and reading and drawing everything then
    // made long Marketplace feeds lag.
    let stale = true;
    let timer = 0;
    let countTimer = 0;
    const onStore = (c) => {
      if (!chrome.runtime?.id) return;
      if (c.saved || c.savedSearches || c.alertsAck) {
        clearTimeout(countTimer);
        countTimer = setTimeout(() => count().catch(() => {}), 300);
      }
      if (c.alertsAck && Object.keys(c).length === 1) return;
      if (!["saved", "savedSearches", "listingMemory", "usage", "stats", "startHidden", "provider", "anthropicKey", "oaiModel", "useAI", "checkEnd", "finds", "soldSignedOut"].some((k) => c[k])) return;
      if (!isShown()) return void (stale = true);
      clearTimeout(timer);
      timer = setTimeout(() => refresh().then(seen).catch(() => {}), 400);
    };
    chrome.storage.onChanged.addListener(onStore);
    // Access given or taken away (only seen on Tirekick's own page: a store page's script has no permissions API).
    const onAccess = () => isShown() ? refresh().catch(() => {}) : void (stale = true);
    chrome.permissions?.onAdded.addListener(onAccess);
    chrome.permissions?.onRemoved.addListener(onAccess);
    // The panel's Home goes with the panel (a paused or replaced copy); the hub's lives as long as its page.
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      clearTimeout(countTimer);
      try {
        chrome.storage.onChanged.removeListener(onStore);
        chrome.permissions?.onAdded.removeListener(onAccess);
        chrome.permissions?.onRemoved.removeListener(onAccess);
      } catch {}
    });
    const drawn = refresh;
    refresh = async () => {
      stale = false;
      return drawn();
    };

    return {
      refresh: () => refresh(),
      seen,
      count,
      markStale: () => (stale = true),
      // Shown again: draw it if anything changed while it was out of sight, then count what's been seen.
      wake: () => (stale ? refresh() : Promise.resolve()).then(seen),
    };
  }

  // ---------- New in this version ----------
  // After an update that brought features which are off until you turn them on (TKShared.NEW_FEATURES, listed by
  // background.js noteWhatsNew), a card that names each with a Turn on button. On Tirekick's own page (and its popup)
  // the button asks the browser right in the click, when the feature needs it; a store page's panel can't ask, so
  // there it opens Tirekick's page. Got it puts the card away; it also goes once everything on it is on. Being on
  // screen marks it seen, which takes the dot off the toolbar icon.
  //   const news = TKHome.news(box, { send, isShown, signal });  news.refresh(), news.seen()
  function news(box, { send, isShown = () => true, signal }) {
    const canAsk = !!chrome.permissions?.request;
    const keys = () => {
      const k = { whatsNew: null, whatsNewSeen: false };
      for (const f of TKShared.NEW_FEATURES) (k[f.setting] = false), f.needs && (k[f.needs] = false);
      return k;
    };
    let said = ""; // what the last press said, until the next draw that changes the list
    let list = [];
    let seenNow = false;
    const done = () => chrome.storage.local.remove(["whatsNew", "whatsNewSeen", "whatsNewAsked"]);
    const turnOn = (f, btn) => {
      const ask = TKShared.featureAsk(f);
      if (ask && !canAsk) return void send("openHome").catch(() => {});
      btn.disabled = true;
      const on = () => chrome.storage.local.set({ [f.setting]: true }).then(() => chrome.storage.local.remove("whatsNewAsked"));
      if (!ask) return void on().catch(() => (btn.disabled = false));
      // The browser asks only in the click: nothing is awaited before the request. The note lets the background
      // finish the job if the question closes this popup first (background.js finishOptIn).
      chrome.storage.local.set({ whatsNewAsked: f.id }).catch(() => {});
      chrome.permissions.request(ask).catch(() => false).then((ok) => {
        if (ok) return on();
        said = `${f.title} stays off: the browser wasn't given what it asked for. Settings has the same switch.`;
        btn.disabled = false;
        chrome.storage.local.remove("whatsNewAsked").catch(() => {});
        refresh();
      }).catch(() => {});
    };
    async function refresh() {
      const d = await chrome.storage.local.get(keys());
      const was = list.map((f) => f.id).join();
      list = d.whatsNew?.ids?.length ? TKShared.pendingFeatures(d.whatsNew.ids, d) : [];
      if (was && list.map((f) => f.id).join() !== was) said = ""; // something got turned on: the old note is done
      seenNow = d.whatsNewSeen === true;
      // All of it on (here, in settings or on the panel): the card has done its job, and doesn't come back if one
      // is turned off later.
      if (d.whatsNew && !list.length) done().catch(() => {});
      if (!list.length) return void box.replaceChildren();
      const v = chrome.runtime.getManifest().version;
      const also = TKShared.alsoNew(d.whatsNew?.from, v);
      box.replaceChildren(h("section", { class: "hm-sec hm-news", "aria-labelledby": "hm-news-h" },
        h("h3", { id: "hm-news-h" }, "New in this version", h("span", { class: "hm-grow" }), h("span", { class: "hm-count" }, `Updated to ${v}`)),
        h("p", { class: "hm-hint" }, list.length === 1 ? "Tirekick was updated. This is off until you turn it on:" : "Tirekick was updated. These are off until you turn them on:"),
        h("ul", { class: "hm-newlist" }, ...list.map((f) => {
          const btn = h("button", { class: "hm-btn", "aria-label": `Turn on: ${f.title}` }, TKShared.featureAsk(f) && !canAsk ? "Turn on in Tirekick" : "Turn on");
          btn.addEventListener("click", () => turnOn(f, btn));
          return h("li", {}, h("div", {}, h("b", {}, f.title), h("span", { class: "hm-hint" }, f.text)), btn);
        })),
        said ? h("p", { class: "hm-hint", role: "status" }, said) : null,
        ...(also.length ? [h("p", { class: "hm-hint hm-also" }, "Also new, and on already:"), h("ul", { class: "hm-alsolist" }, ...also.map((f) => h("li", {}, h("div", {}, h("b", {}, f.title), h("span", { class: "hm-hint" }, f.text)))))] : []),
        h("div", { class: "acts" },
          h("button", { class: "hm-btn", onclick: () => done().catch(() => {}) }, "Got it"),
          h("button", { class: "hm-btn", onclick: () => send("openOptions").catch(() => {}) }, "Open settings"))));
      seen();
    }
    function seen() {
      if (list.length && !seenNow && isShown()) (seenNow = true), chrome.storage.local.set({ whatsNewSeen: true }).catch(() => {});
    }
    const watched = ["whatsNew", ...TKShared.NEW_FEATURES.flatMap((f) => [f.setting, f.needs]).filter(Boolean)];
    const onStore = (c) => chrome.runtime?.id && watched.some((k) => c[k]) && refresh().catch(() => {});
    chrome.storage.onChanged.addListener(onStore);
    signal?.addEventListener("abort", () => {
      try {
        chrome.storage.onChanged.removeListener(onStore);
      } catch {}
    });
    return { refresh, seen, get count() { return seenNow ? 0 : list.length; } };
  }

  // Home's look, in the panel's tokens (--paper, --ink, --display…): the panel and the hub page both use it.
  const CSS = `
    .hm { display:grid; gap:2px; }
    .hm-sec { padding:14px 0 8px; border-top:var(--bw) solid var(--rule); }
    .hm-sec:first-child { border-top:0; padding-top:10px; }
    .hm h3 { margin:0 0 10px; display:flex; align-items:baseline; gap:8px; color:var(--ink); font:600 17px/1.3 var(--display); letter-spacing:-.01em; }
    .hm h3 .hm-count, .hm h3 .hm-btn { font-family:var(--ui); letter-spacing:normal; }
    .hm .hm-grow { flex:1; }
    .hm .hm-count { font-size:13px; font-weight:400; font-variant-numeric:tabular-nums; }
    .hm .hm-hint { display:block; color:var(--muted); font-size:13px; }
    .hm p.hm-hint { margin:8px 0 0; }
    .hm .hm-empty { color:var(--muted); font-size:14px; padding:2px 0 8px; }
    .hm a { color:var(--ink); text-underline-offset:3px; text-decoration-color:var(--line); }
    .hm a:hover { text-decoration-color:currentColor; }
    .hm-btn { display:inline-block; min-height:24px; font:600 13px/1.2 var(--ui); padding:5px 10px; border:var(--bw) solid var(--line); border-radius:var(--r-sm); background:none; color:var(--ink); cursor:pointer; text-decoration:none; }
    .hm-btn:hover { border-color:var(--ink); }
    .hm-btn.primary { background:var(--btn); color:var(--on-btn); border-color:var(--btn); }
    .hm-btn.small { padding:4px 8px; }
    .hm-btn:focus-visible, .hm a:focus-visible, .hm .col:focus-visible, .hm summary:focus-visible { outline:2px solid var(--ink); outline-offset:2px; }
    .hm-bar { height:3px; border-radius:2px; background:var(--rule); overflow:hidden; margin:0 0 10px; }
    .hm-bar i { display:block; height:100%; background:var(--v-great); }
    .hm-steps { list-style:none; margin:0 0 8px; padding:0; display:grid; gap:8px; }
    .hm-steps li { display:grid; grid-template-columns:22px 1fr; gap:10px; align-items:start; padding:10px 12px; border:var(--bw) solid var(--rule); border-radius:var(--r-sm); font-size:13px; }
    .hm-steps li:not(.done) { background:var(--raise); }
    .hm-steps .num { width:22px; height:22px; border-radius:50%; display:grid; place-items:center; font:600 13px/1 var(--ui); box-shadow:inset 0 0 0 1px var(--line); color:var(--muted); }
    .hm-steps li.done .num { background:var(--v-great); box-shadow:none; color:var(--on-v); }
    .hm-steps li.done b { color:var(--muted); font-weight:400; text-decoration:line-through; text-decoration-color:var(--line); }
    .hm-steps b { display:block; font-weight:600; }
    .hm-steps .acts { display:flex; gap:6px; flex-wrap:wrap; margin-top:8px; }
    .hm-alerts { display:grid; gap:8px; }
    .hm-alert { display:grid; grid-template-columns:auto 1fr; gap:10px; align-items:start; padding:9px 11px; border:var(--bw) solid var(--rule); border-radius:var(--r-sm); font-size:13px; }
    .hm-alert.new { border-color:var(--rule); background:var(--raise); }
    .hm-tag { font-size:13px; font-weight:600; padding:1px 8px; border-radius:999px; background:var(--paper-2); color:var(--muted); white-space:nowrap; }
    .hm-alert.new .hm-tag { background:var(--new-bg); color:var(--new-fg); }
    .hm-alert .t { min-width:0; overflow-wrap:anywhere; }
    .hm-alert .t a { font-weight:600; }
    .hm-alert .t small { display:block; color:var(--muted); font-size:13px; }
    .hm .down { color:var(--v-great); font-weight:600; }
    .hm-tiles { display:grid; grid-template-columns:repeat(auto-fit, minmax(128px, 1fr)); gap:14px 16px; }
    .hm-tile { padding:2px 0 0 12px; border-left:2px solid var(--rule); }
    /* a number you can act on is a button: it goes to the list behind it */
    button.hm-tile { all:unset; box-sizing:border-box; display:flex; flex-direction:column; justify-content:flex-start; padding:2px 0 0 12px; border-left:2px solid var(--rule); cursor:pointer; transition:border-color .15s; }
    button.hm-tile:hover { border-left-color:var(--ink); }
    button.hm-tile:focus-visible { outline:2px solid var(--ink); outline-offset:2px; }
    /* the detail sections fold: a heading you can open */
    .hm-fold > summary { list-style:none; cursor:pointer; min-height:24px; }
    .hm-fold > summary::-webkit-details-marker { display:none; }
    .hm-fold > summary h3 { margin-bottom:0; }
    .hm-fold > summary h3::after { content:"+"; margin-left:auto; padding-left:10px; color:var(--muted); font:400 16px/1 var(--ui); }
    .hm-fold[open] > summary h3::after { content:"\\2212"; }
    .hm-fold[open] > summary { margin-bottom:10px; }
    .hm-fold > summary:focus-visible { outline:2px solid var(--ink); outline-offset:2px; }
    .hm-tile span { display:block; color:var(--muted); font-size:13px; }
    .hm-tile b { display:block; font:600 24px/1.2 var(--display); font-variant-numeric:lining-nums; letter-spacing:-.01em; }
    .hm-tile small { display:block; color:var(--muted); font-size:13px; line-height:1.35; }
    .hm-chart { position:relative; padding:20px 0 0 44px; }
    .hm .plot { position:relative; height:96px; display:flex; align-items:flex-end; gap:2px; border-bottom:var(--bw) solid var(--rule); }
    .hm .grid { position:absolute; left:0; right:0; height:0; border-top:var(--bw) solid var(--rule); pointer-events:none; }
    .hm .ylab { position:absolute; left:-44px; width:38px; text-align:right; font-size:13px; color:var(--muted); transform:translateY(-50%); font-variant-numeric:tabular-nums; }
    .hm .col { flex:1; min-width:0; height:100%; display:flex; align-items:flex-end; justify-content:center; background:none; border:0; padding:0; cursor:default; position:relative; }
    .hm .col i { display:block; width:100%; max-width:14px; border-radius:3px 3px 0 0; background:var(--muted); opacity:.45; transition:opacity .12s; }
    .hm .col.peak i, .hm .col:hover i, .hm .col:focus-visible i { opacity:1; background:var(--accent); }
    .hm .xaxis { display:flex; justify-content:space-between; gap:6px; font-size:13px; color:var(--muted); margin-top:5px; }
    .hm-tip { position:absolute; z-index:5; pointer-events:none; background:var(--ink); color:var(--on-ink); padding:5px 9px; border-radius:var(--r-sm); font-size:13px; opacity:0; transform:translate(-50%, -100%); transition:opacity .1s; white-space:nowrap; }
    .hm-tip b { font:600 15px/1.2 var(--display); display:block; }
    .hm-tip.show { opacity:1; }
    .hm-table { margin-top:10px; }
    .hm-table summary { cursor:pointer; color:var(--muted); font-size:13px; padding:3px 0; }
    .hm table { border-collapse:collapse; width:100%; font-size:13px; margin-top:6px; }
    .hm th, .hm td { text-align:left; padding:4px 6px; border-bottom:var(--bw) solid var(--rule); }
    .hm td.n, .hm th.n { text-align:right; font-variant-numeric:tabular-nums; }
    .hm-check { margin-top:10px; color:var(--muted); font-size:13px; display:flex; gap:6px 14px; flex-wrap:wrap; align-items:center; }
    .hm-foot { margin-top:14px; padding-top:12px; border-top:var(--bw) solid var(--rule); color:var(--muted); font-size:13px; display:flex; gap:6px 14px; flex-wrap:wrap; align-items:center; }
    .hm-news .hm-hint { margin:0 0 10px; }
    .hm-newlist { list-style:none; margin:0 0 10px; padding:0; display:grid; gap:8px; }
    .hm-newlist li { display:grid; grid-template-columns:1fr auto; gap:6px 12px; align-items:center; padding:10px 12px; border:var(--bw) solid var(--rule); border-radius:var(--r-sm); background:var(--raise); font-size:13px; }
    .hm-newlist b { display:block; font-weight:600; }
    .hm-newlist .hm-hint { margin:0; }
    .hm-alsolist { list-style:none; margin:0 0 10px; padding:0; display:grid; gap:6px; }
    .hm-alsolist li { padding:8px 12px; border:var(--bw) solid var(--rule); border-radius:var(--r-sm); font-size:13px; }
    .hm-alsolist b { display:block; font-weight:600; }
    .hm-alsolist .hm-hint { margin:0; }
    .hm-news .acts { display:flex; gap:6px; flex-wrap:wrap; }
    .hm-btn:disabled { opacity:.6; cursor:default; }
    @media (prefers-reduced-motion: reduce) { .hm .col i, .hm-tip { transition:none; } }
`;

  window.TKHome = { mount, news, CSS };
})();
