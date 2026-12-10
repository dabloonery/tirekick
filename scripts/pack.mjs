// Builds the store zips, with only what the extension needs, checked first:
//   dist/tirekick-<version>.zip          Chrome Web Store and Edge Add-ons (and Vivaldi, Brave, Opera: any Chromium)
//   dist/tirekick-<version>-firefox.zip  addons.mozilla.org
//   deno task pack     (or: node scripts/pack.mjs)
// manifest.json in the folder is Chrome's (Chrome and Vivaldi load the folder unpacked as is, and list a key meant
// for Firefox under Errors). The Firefox zip's manifest is made from it here: background.scripts in place of the
// worker, and the gecko settings below. In Firefox, load that zip at about:debugging.
// Firefox's settings. The id never changes, or Firefox users lose their saved data on the next update. The data
// question matches store/PRIVACY.md: listing text goes only to the AI service you set up, so "website content" is
// optional and asked for when the AI is turned on (options/options.js).
const GECKO = {
  id: "tirekick@tirekick.app",
  strict_min_version: "140.0",
  data_collection_permissions: { required: ["none"], optional: ["websiteContent"] },
};
// No dependencies: it writes the zip itself (deflate, fixed timestamps, so the same files give the same zip).

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const problems = [];
const fail = (msg) => problems.push(msg);

// ---------- what ships ----------
const SHIP = ["manifest.json", "LICENSE", "NOTICE", "background.js", "content", "options", "hub", "lib", "icons", "fonts"];
const files = [];
const walk = (rel) => {
  const full = path.join(ROOT, rel);
  if (fs.statSync(full).isDirectory()) for (const n of fs.readdirSync(full).sort()) walk(path.posix.join(rel.split(path.sep).join("/"), n));
  else files.push(rel.split(path.sep).join("/"));
};
for (const s of SHIP) fs.existsSync(path.join(ROOT, s)) ? walk(s) : fail(`missing: ${s}`);

// ---------- checks ----------
const manifest = JSON.parse(read("manifest.json"));
// version_name ("0.59.0-dev") marks a build loaded from the folder; the store zip leaves it out, so the store shows
// the plain version.
if (manifest.version_name && !manifest.version_name.startsWith(manifest.version)) fail(`version_name ${manifest.version_name} doesn't start with the version ${manifest.version}`);
if (manifest.name.length > 75) fail(`the name is ${manifest.name.length} characters; the Chrome Web Store allows 75`);
if (manifest.description.length > 132) fail(`the description is ${manifest.description.length} characters; the Chrome Web Store allows 132`);
for (const size of Object.keys(manifest.icons || {})) if (!files.includes(manifest.icons[size])) fail(`icon not found: ${manifest.icons[size]}`);
for (const f of [manifest.background?.service_worker, manifest.options_ui?.page]) if (f && !files.includes(f)) fail(`not found: ${f}`);
// Chrome lists these under Errors when the folder is loaded unpacked: they go in the Firefox zip only.
if (manifest.background?.scripts) fail("manifest.json has background.scripts: Chrome says it needs Manifest V2. The Firefox zip adds it.");
if (manifest.browser_specific_settings) fail("manifest.json has browser_specific_settings: the Firefox zip adds it (GECKO in scripts/pack.mjs).");
// Firefox: an event page loads background.scripts in order, where Chrome's worker calls importScripts: the files
// background.js imports, then itself.
const imported = [...(read("background.js").match(/importScripts\(([^)]*)\)/)?.[1] || "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
if (!imported.length || imported.some((f) => !files.includes(f))) fail(`background.js imports ${JSON.stringify(imported)}; each must ship`);
// every file the background script injects into pages, and every script a page of ours loads
const bg = read("background.js");
for (const [, f] of bg.matchAll(/"((?:content|lib)\/[\w.-]+\.js)"/g)) if (!files.includes(f)) fail(`background.js names ${f}, which isn't there`);
for (const html of files.filter((f) => f.endsWith(".html"))) {
  for (const [, src] of read(html).matchAll(/<script[^>]+src="([^"]+)"/g)) {
    const target = path.posix.normalize(path.posix.join(path.posix.dirname(html), src));
    if (!files.includes(target)) fail(`${html} loads ${src}, which isn't there`);
  }
}
if (files.some((f) => /\.map$|^tests\/|node_modules|\.test\./.test(f))) fail("test or build files would ship");
// the font's license asks for its full text in every copy (SIL OFL 1.1, condition 2)
if (files.some((f) => f.endsWith(".woff2")) && !(files.includes("fonts/LICENSE.md") && read("fonts/LICENSE.md").includes("SIL OPEN FONT LICENSE Version 1.1"))) fail("fonts/LICENSE.md must carry the font license's full text");
const bigNames = files.filter((f) => fs.statSync(path.join(ROOT, f)).size > 400 * 1024);
if (bigNames.length) fail(`unusually large: ${bigNames.join(", ")}`);
if (problems.length) {
  console.error(problems.map((p) => `  ✗ ${p}`).join("\n"));
  (globalThis.Deno ? Deno.exit : process.exit)(1);
}

// ---------- zip ----------
// zlib.crc32 is in Node 22 and later; otherwise the usual table-driven CRC-32.
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crcOf =
  zlib.crc32 ??
  ((buf) => {
    let c = 0xffffffff;
    for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  });
// manifest.json for one browser: no version_name, and no keys meant for the other browser.
const storeManifest = (browser) => {
  const m = JSON.parse(read("manifest.json"));
  delete m.version_name;
  if (browser === "firefox") {
    delete m.minimum_chrome_version;
    m.background = { scripts: [...imported, "background.js"] }; // an event page, in place of the worker
    m.browser_specific_settings = { gecko: GECKO };
    // addons.mozilla.org allows 45 characters for the name, so the Firefox zip uses short_name ("Tirekick"),
    // the name its listing already has.
    if (m.name.length > 45) m.name = m.short_name;
  }
  return Buffer.from(`${JSON.stringify(m, null, 2)}\n`, "utf8");
};
const DOS_DATE = (0 << 9) | (1 << 5) | 1; // 1980-01-01
function zipOf(browser) {
  const parts = [];
  const central = [];
  let offset = 0;
  for (const name of files) {
    const data = name === "manifest.json" ? storeManifest(browser) : fs.readFileSync(path.join(ROOT, name));
    const deflated = zlib.deflateRawSync(data, { level: 9 });
    const [method, body] = deflated.length < data.length ? [8, deflated] : [0, data];
    const nameBuf = Buffer.from(name, "utf8");
    const crc = crcOf(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // names are UTF-8
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(DOS_DATE, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    parts.push(local, nameBuf, body);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE((3 << 8) | 20, 4);
    entry.writeUInt16LE(20, 6);
    entry.writeUInt16LE(0x0800, 8);
    entry.writeUInt16LE(method, 10);
    entry.writeUInt16LE(0, 12);
    entry.writeUInt16LE(DOS_DATE, 14);
    entry.writeUInt32LE(crc, 16);
    entry.writeUInt32LE(body.length, 20);
    entry.writeUInt32LE(data.length, 24);
    entry.writeUInt16LE(nameBuf.length, 28);
    entry.writeUInt32LE((0o100644 << 16) >>> 0, 38);
    entry.writeUInt32LE(offset, 42);
    central.push(entry, nameBuf);
    offset += local.length + nameBuf.length + body.length;
  }
  const centralBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, centralBuf, end]);
}

fs.mkdirSync(path.join(ROOT, "dist"), { recursive: true });
for (const [browser, suffix] of [["chromium", ""], ["firefox", "-firefox"]]) {
  const zip = zipOf(browser);
  const out = path.join(ROOT, "dist", `tirekick-${manifest.version}${suffix}.zip`);
  fs.writeFileSync(out, zip);
  console.log(`${files.length} files, ${(zip.length / 1024).toFixed(0)} KB → ${path.relative(ROOT, out)}`);
}
