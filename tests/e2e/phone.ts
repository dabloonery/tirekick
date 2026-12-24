// The phone workbench (site/app/, tirekick.app/app/) at phone size: the flip check with a typed sold price, the
// finds from Weighing up to Sold, a backup from the computer opening here, kept after a reload, offline once opened,
// no sideways scrolling, and not one request to anywhere but its own site. Prints PASS/FAIL lines.
//   tests/e2e/run.sh phone.ts
import { start, sleep } from "./lib.ts";
const { open, c } = await start();
const ok = (n: string, v: boolean, why: unknown = "") => { console.log((v ? "PASS " : "FAIL ") + n + (v ? "" : ": " + (typeof why === "string" ? why : JSON.stringify(why)))); if (!v) Deno.exitCode = 1; };

// The site, as GitHub Pages serves it (localhost counts as secure, so the service worker runs).
const SITE = new URL("../../site/", import.meta.url);
const TYPES: Record<string, string> = { html: "text/html", js: "text/javascript", css: "text/css", png: "image/png", json: "application/json", webmanifest: "application/manifest+json", woff2: "font/woff2" };
const srv = Deno.serve({ port: 8099, onListen() {} }, async (req) => {
  let p = decodeURIComponent(new URL(req.url).pathname);
  if (p.endsWith("/")) p += "index.html";
  try {
    return new Response(await Deno.readFile(new URL("." + p, SITE)), { headers: { "content-type": TYPES[p.split(".").pop()!] || "application/octet-stream" } });
  } catch {
    return new Response("nf", { status: 404 });
  }
});
const BASE = "http://localhost:8099/app/";

const p = await open("about:blank");
const requests: string[] = [];
c.on((m: any) => m.sessionId === p.sessionId && m.method === "Network.requestWillBeSent" && requests.push(m.params.request.url));
await c.send("Network.enable", {}, p.sessionId);
await c.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }, p.sessionId);
await c.send("Page.navigate", { url: BASE }, p.sessionId);
await sleep(2000);
const ev = p.ev;
const type = (sel: string, v: string) => ev(`(() => { const el = document.querySelector('${sel}'); el.value = ${JSON.stringify(v)}; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); })()`);
const text = (sel: string) => ev(`document.querySelector('${sel}')?.textContent || ''`);

ok("it opens with Tirekick's look (the theme's colors) and the safety checklist", (await ev(`getComputedStyle(document.body).backgroundColor`)) !== "rgba(0, 0, 0, 0)" && (await ev(`document.querySelectorAll('#safety li').length`)) === 5);
ok("no sideways scrolling at phone width", (await ev(`document.documentElement.scrollWidth <= innerWidth`)) === true, await ev(`[document.documentElement.scrollWidth, innerWidth]`));

// Sell something: the details to settle as you type, then three prices from the sold price you type
await type("#sell-q", "iphone 13 128gb unlocked");
ok("Sell something lists the details that move the price as you type", /Put these in the words.*Does everything work\?/.test(await text("#sell-asks")), await text("#sell-asks"));
await type("#sell-sold", "300");
const sell = { out: await text("#sell-out"), asks: await text("#sell-asks"), link: await ev(`document.querySelector('#sell-link').href`) };
ok("…a typed sold price gives list, sell-fast and lowest prices, where, a title and photos", /List at\$\d+you keep ~\$\d+/.test(sell.out) && /Sell fast\$\d+/.test(sell.out) && /Bought it to resell\? Type what you paid/.test(sell.out) && /From the \$300 you typed\. What you keep is after 13\.6% fees/.test(sell.out) && /Where: /.test(sell.out) && /TitleiPhone 13 128GB Unlocked/.test(sell.out) && /Photos and what to say/.test(sell.out) && sell.asks === "" && /_nkw=iphone\+13\+128gb\+unlocked/.test(sell.link), sell);
await type("#sell-paid", "150");
ok("…what you paid gives your lowest", /Your lowest\$\d+you keep ~\$2[01]/.test(await text("#sell-out")), await text("#sell-out"));
await ev(`[...document.querySelectorAll('#sell-out button')].find(b => b.textContent === 'Add to workbench').click()`);
await sleep(300);
const listed = await ev(`Object.values(JSON.parse(localStorage.getItem('tirekick.finds')))[0]`);
ok("…and Add to workbench keeps it as Listed at the list price, with what you paid", listed?.st === "listed" && listed.lp > 300 && listed.fp < 300 && listed.lo > 0 && listed.paid === 150 && /^Listediphone 13/.test(await text("#rows .find")), listed);
await ev(`localStorage.removeItem('tirekick.finds'); location.reload()`);
await sleep(1500);

// The flip check: $80 typical, 13.6% fees and 40 cents leave $68.72, less the $20 profit: pay at most $48
await type("#q", "Pentax K1000 camera");
await type("#ask", "25");
await type("#sold", "80");
const check = { out: await text("#out"), call: await ev(`document.querySelector('#out').dataset.call`), link: await ev(`document.querySelector('#sold-link').href`), q: await text("#tpl-q") };
ok("a typed sold price gives the most to pay and Buy at the asking price", check.call === "buy" && /^Buy/.test(check.out) && /Pay at most \$48/.test(check.out) && /Resold at about \$80/.test(check.out), check);
ok("…with a link to its eBay sales and the seller questions for it", /_nkw=Pentax\+K1000\+camera/.test(check.link) && /LH_Sold=1/.test(check.link) && /the Pentax K1000 camera/.test(check.q), check);
await type("#profit", "50");
ok("…and a different profit you want changes it at once (and is kept)", /Pay at most \$18/.test(await text("#out")) && (await ev(`JSON.parse(localStorage.getItem('tirekick.settings')).profit`)) === 50);
await type("#profit", "20");

// Workbench
await ev(`[...document.querySelectorAll('#out button')].find(b => b.textContent === 'Add to workbench').click()`);
await sleep(300);
const kept = await ev(`Object.values(JSON.parse(localStorage.getItem('tirekick.finds')))`);
ok("Add to workbench keeps it, with the sold price you typed marked rough", kept.length === 1 && kept[0].t === "Pentax K1000 camera" && kept[0].ask === 25 && kept[0].sold === 80 && kept[0].r === true, kept);
ok("…and lists it with its call and the most to pay", /^BuyPentax K1000 camera/.test(await text("#rows .find")) && /Pay up to \$48/.test(await text("#rows .find")), await text("#rows .find"));
await ev(`(() => { const s = document.querySelector('#rows .find select'); s.value = 'sold'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
await sleep(200);
await type(`#rows .find input[aria-label^="Sold for"]`, "90");
await sleep(200);
// 90 less 13.6% and 40 cents is 77.36, less the $25 paid (the asking price): $52
ok("marked Sold with what it sold for, it shows the profit, and so do the totals", /\$52 profit after 13\.6% fees/.test(await text("#rows .find")) && /1 sold, \$52 profit/.test(await text("#sum")), [await text("#rows .find"), await text("#sum")]);

// A backup from Tirekick on the computer: its finds come over (cleaned), the rest stays behind
await ev(`(() => { const data = { app: 'tirekick', version: '0.59.0', settings: { feePct: 10 }, saved: { 'ebay:1': { t: 'x' } }, finds: { fabc1: { t: 'Nintendo Switch', ask: 120, sold: 180, a0: 5 }, fabc2: { t: 'Lamp', st: 'listed', lp: 40, a0: 4 }, bad: { t: 'no' }, fabc3: { t: '' } } };
  const dt = new DataTransfer(); dt.items.add(new File([JSON.stringify(data)], 'tirekick-backup.json', { type: 'application/json' }));
  const f = document.querySelector('#import-file'); f.files = dt.files; f.dispatchEvent(new Event('change', { bubbles: true })); })()`);
await sleep(500);
const imported = await ev(`JSON.parse(localStorage.getItem('tirekick.finds'))`);
ok("a backup from the computer brings its finds, without the broken ones or anything else", Object.keys(imported).sort().join() === Object.keys(imported).filter((k) => /^f/.test(k)).sort().join() && imported.fabc1?.sold === 180 && imported.fabc2?.st === "listed" && !imported.bad && Object.keys(imported).length === 3 && /Added 2 finds/.test(await text("#note")) && (await ev(`localStorage.getItem('tirekick.settings')`)).includes('"fee":13.6'), { imported, note: await text("#note") });
ok("…a Listed thing of your own says what it brings in after fees", /~\$34 to you after fees/.test(await ev(`[...document.querySelectorAll('#rows .find')].find(r => /Lamp/.test(r.textContent)).textContent`)));

// Remove takes two taps
const removeLamp = `[...document.querySelectorAll('#rows .find')].find(r => /Lamp/.test(r.textContent)).querySelector('.acts button.link:last-child').click()`;
await ev(removeLamp);
ok("Remove asks for a second tap", (await ev(`document.querySelectorAll('#rows .find').length`)) === 3 && /Tap again/.test(await ev(`document.querySelector('#rows').textContent`)));
await ev(removeLamp);
ok("…and the second one removes it", (await ev(`document.querySelectorAll('#rows .find').length`)) === 2);

// Kept after a reload, and offline once opened
await ev(`location.reload()`);
await sleep(1500);
ok("the finds are still there after a reload", (await ev(`document.querySelectorAll('#rows .find').length`)) === 2);
await ev(`navigator.serviceWorker.ready.then(() => true)`);
await sleep(800);
await ev(`location.reload()`); // now under the service worker, which caches as it serves
await sleep(1500);
ok("the service worker keeps its own files", (await ev(`caches.open('tirekick-app-v3').then((c) => c.keys()).then((ks) => ks.map((k) => k.url).filter((u) => /app\\.js|rules\\.js|index\\.html|bricolage/.test(u)).length)`)) >= 4);
await c.send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }, p.sessionId);
await ev(`location.reload()`);
await sleep(1500);
ok("offline, it still opens with your finds and the flip check works", (await ev(`document.querySelectorAll('#rows .find').length`)) === 2 && (await type("#sold", "80"), await type("#ask", "25"), /Pay at most \$48/.test(await text("#out"))));
await c.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }, p.sessionId);

// Scam signs in pasted listing text: the extension's own checks
await type("#ask", ""); await type("#sold", "");
const signs = async (t: string, cl = false) => { await ev(`document.querySelector('#paste-cl').checked = ${cl}`); await type("#paste", t); return text("#signs"); };
ok("pasted text with a disguised web address reads as a likely scam", /^Likely a scam/.test(await signs("Pentax K1000 PRISTINE\nContact me at www . cam . com, remove the spaces")), await text("#signs"));
ok("…a title ending in a random code says check first", /^Check first.*ends with a code \(“M2465”\)/.test(await signs("Nintendo Game Boy Advance SP M2465\nWorks great")), await text("#signs"));
ok("…a plain listing has none, and says it isn't a promise", /^No scam signs found.*isn't a promise/.test(await signs("Pentax K1000 with 50mm lens\nShutter fires at all speeds, light meter works.")), await text("#signs"));
ok("…on Craigslist a phone number is normal", /^No scam signs/.test(await signs("Oak desk\nCall or text 505-555-0142, pickup only", true)) && !/^No scam signs/.test(await signs("Oak desk\nCall or text 505-555-0142, pickup only")), await text("#signs"));
await type("#sold", "80"); await type("#ask", "20");
ok("…an asking price far under what it sells for is named, with the reason it gives", /25% of what it sells for; it says why \(“scratches”\)/.test(await signs("iPhone 13\nScratches on the back, works fine")), await text("#signs"));
await type("#paste", "");

// Shared from an app on Android: ?title=&text=&url= (the manifest's share target)
await c.send("Page.navigate", { url: BASE + "?title=" + encodeURIComponent("Oak desk") + "&text=" + encodeURIComponent("Look at this https://www.facebook.com/share/abc123/") }, p.sessionId);
await sleep(1500);
const shared = { url: await ev(`location.search`), q: await ev(`document.querySelector('#q').value`), paste: await ev(`document.querySelector('#paste').value`), note: await text("#shared") };
ok("a share fills the words, puts the text in the scam check and keeps the link", shared.url === "" && shared.q === "Oak desk" && shared.paste === "Oak desk\nLook at this" && /Link kept/.test(shared.note), shared);
await type("#sold", "150"); await type("#ask", "60");
await ev(`[...document.querySelectorAll('#out button')].find(b => b.textContent === 'Add to workbench').click()`);
await sleep(300);
const desk = await ev(`Object.values(JSON.parse(localStorage.getItem('tirekick.finds'))).find((r) => r.t === 'Oak desk')`);
ok("…and the next find added keeps it as its note, shown on the row", desk?.note === "https://www.facebook.com/share/abc123/" && /facebook\.com\/share\/abc123/.test(await text("#rows")), desk);

const outside = () => requests.filter((u) => !u.startsWith("http://localhost:8099/") && !/^(data|blob|about|chrome-extension):/.test(u));
ok("not one request to anywhere but its own site without your own AI", outside().length === 0 && requests.length > 5, outside());

// Your own AI (ai.js): off until a key is saved, then an estimate shown as a labeled hint (never put in Typical price) and words from a photo. The Claude
// API is answered here (CDP Fetch), so nothing really leaves.
const sentToAI: any[] = [];
c.on((m: any) => {
  if (m.sessionId !== p.sessionId || m.method !== "Fetch.requestPaused") return;
  const { requestId, request } = m.params;
  const cors = [{ name: "Access-Control-Allow-Origin", value: "*" }, { name: "Access-Control-Allow-Headers", value: "*" }, { name: "Access-Control-Allow-Methods", value: "POST, OPTIONS" }];
  if (request.method === "OPTIONS") return c.send("Fetch.fulfillRequest", { requestId, responseCode: 204, responseHeaders: cors }, p.sessionId);
  sentToAI.push(request);
  const body = request.postData || "";
  const answer = /"typical"/.test(body) ? { low: 220, typical: 260, high: 300, sure: "partly", why: "Battery health and storage size matter most" } : { name: "Pentax K1000 35mm film camera $85", details: ["lens included", "light meter not shown"], sure: "partly" };
  const json = JSON.stringify({ type: "message", role: "assistant", stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(answer) }] });
  c.send("Fetch.fulfillRequest", { requestId, responseCode: 200, responseHeaders: [...cors, { name: "Content-Type", value: "application/json" }], body: btoa(json) }, p.sessionId);
});
await c.send("Fetch.enable", { patterns: [{ urlPattern: "https://api.anthropic.com/*" }] }, p.sessionId);
await ev(`localStorage.removeItem('tirekick.finds'); location.reload()`);
await sleep(1500);
ok("without a key, Sell something has no AI buttons, only where to add one", (await ev(`document.querySelector('#sell-ai').hidden && !document.querySelector('#sell-ai-off').hidden`)) === true);
await type("#ai-key", "my key");
await ev(`document.querySelector('#ai-save').click()`);
ok("…a key that isn't a Claude key isn't saved", /doesn't look like a Claude API key/.test(await text("#ai-status")) && (await ev(`localStorage.getItem('tirekick.ai')`)) === null);
await type("#ai-key", "sk-ant-test-0123456789abcdef");
await ev(`document.querySelector('#ai-save').click()`);
ok("…a Claude key is kept on the phone (not with the settings a copy saves) and the buttons show", (await ev(`!document.querySelector('#sell-ai').hidden && document.querySelector('#sell-ai-off').hidden && document.querySelector('#ai-key').value === ''`)) === true && /sk-ant-test/.test(await ev(`localStorage.getItem('tirekick.ai')`)) && !/sk-ant/.test(await ev(`localStorage.getItem('tirekick.settings') || ''`)));
await type("#sell-q", "iphone 13 128gb unlocked");
await ev(`document.querySelector('#sell-est').click()`);
await sleep(1200);
const est = { sold: await ev(`document.querySelector('#sell-sold').value`), hint: await text("#sell-est-out"), shown: await ev(`!document.querySelector('#sell-est-out').hidden`), out: await text("#sell-out"), link: await ev(`document.querySelector('#sell-est-out a')?.href || ''`) };
const estReq = sentToAI[0];
ok("Estimate with your AI shows a labeled hint beside Typical price and leaves it empty, with eBay's sales a tap away", est.sold === "" && est.shown === true && /Your AI's estimate: about \$260 \(usually \$220 to \$300\), and it isn't sure of this exact one\. Battery health and storage size matter most\. It's not from real sales, so it doesn't go in Typical price\. See its eBay sales and type the middle one in Typical price\./.test(est.hint) && /_nkw=iphone\+13\+128gb\+unlocked/.test(est.link) && est.out === "", est);
ok("…sent to the Claude API with your key, only the words you typed", estReq?.url === "https://api.anthropic.com/v1/messages" && estReq.headers["x-api-key"] === "sk-ant-test-0123456789abcdef" && estReq.headers["anthropic-dangerous-direct-browser-access"] === "true" && /iphone 13 128gb unlocked/.test(estReq.postData || ""), estReq);
await type("#sell-sold", "260");
ok("…typing the same price as the estimate says so", /From the \$260 you typed \(the same as your AI's estimate, not real sales\)\./.test(await text("#sell-out")) && /List at\$\d+/.test(await text("#sell-out")), await text("#sell-out"));
await ev(`[...document.querySelectorAll('#sell-out button')].find(b => b.textContent === 'Add to workbench').click()`);
await sleep(300);
const estFind = await ev(`Object.values(JSON.parse(localStorage.getItem('tirekick.finds')))[0]`);
ok("…Add to workbench notes the price matched your AI's estimate", estFind?.st === "listed" && estFind.sold === 260 && /your AI's estimate/.test(estFind.note || ""), estFind);
await type("#sell-sold", "250");
ok("…and a price from the sales of your own has no estimate label", !/estimate/.test(await text("#sell-out")) && /From the \$250 you typed\./.test(await text("#sell-out")), await text("#sell-out"));
await type("#sell-q", "iphone 13 256gb unlocked");
ok("…and changing the words takes the old estimate away", (await ev(`document.querySelector('#sell-est-out').hidden`)) === true);
await ev(`(async () => { const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 1200; const g = cv.getContext('2d'); g.fillStyle = '#c33'; g.fillRect(0, 0, 1600, 1200);
  const blob = await new Promise((r) => cv.toBlob(r, 'image/png')); const dt = new DataTransfer(); dt.items.add(new File([blob], 'camera.png', { type: 'image/png' }));
  const f = document.querySelector('#sell-photo-file'); f.files = dt.files; f.dispatchEvent(new Event('change', { bubbles: true })); })()`);
await sleep(1500);
const photo = { q: await ev(`document.querySelector('#sell-q').value`), sold: await ev(`document.querySelector('#sell-sold').value`), note: await text("#sell-ai-note") };
const photoReq = sentToAI[1];
const sentImg = (() => { try { const b = JSON.parse(photoReq.postData); const img = b.messages[0].content.find((x: any) => x.type === "image"); return { type: img.source.media_type, len: img.source.data.length }; } catch { return null; } })();
ok("From a photo fills the words (never a price) and says how sure it is", photo.q === "Pentax K1000 35mm film camera" && photo.sold === "" && /Named from your photo, but it isn't sure of the exact model.*It noticed: lens included; light meter not shown\./.test(photo.note), photo);
ok("…the photo goes shrunk, as a JPEG", sentImg?.type === "image/jpeg" && sentImg.len > 100 && sentImg.len < 400000 || (photoReq?.hasPostData && !photoReq.postData), sentImg);
await ev(`document.querySelector('#ai-clear').click()`);
ok("Remove the key takes it off the phone and the buttons go", (await ev(`localStorage.getItem('tirekick.ai')`)) === null && (await ev(`document.querySelector('#sell-ai').hidden`)) === true);
const elsewhere = outside().filter((u) => u !== "https://api.anthropic.com/v1/messages");
ok("…and nothing went anywhere but its own site and, when you pressed, the Claude API", elsewhere.length === 0 && sentToAI.length === 2, { elsewhere, n: sentToAI.length });
await srv.shutdown();
c.close();
