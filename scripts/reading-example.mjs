// The app with every supplement it can explain already in it, to look at the readings without touching anybody's own list.
// usage: npm run build:web, then node scripts/reading-example.mjs [port]. Only reachable from this Mac. Its address is another
// origin than the real preview, so the browser keeps the two lists apart. It fills in the example only where nothing is stored yet;
// open /?example to start the example over. `--detail` seeds the eight kinds of entry instead: five of the app's own bottles, a mixture typed
// by hand, one found by its label and one nobody recognised. `--www=<folder>` serves another build, to compare. The bottle pictures come from public/assets/products and are never published.
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url))), port = Number(process.argv[2] ?? 3251);
const www = process.argv.find((x) => x.startsWith("--www="))?.slice(6) ?? join(root, "web-app/www"), detail = process.argv.includes("--detail");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".txt": "text/plain; charset=utf-8", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon", ".wasm": "application/wasm" };

/* Runs in the page before the app. */
function seed(detail) {
  const key = "pill-reminder-prototype-v1", again = new URLSearchParams(location.search).has("example");
  if (localStorage.getItem(key) && !again) return;
  const now = new Date(), day = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const today = day(now), since = day(new Date(now.getTime() - 3 * 864e5));
  const base = { sure: true, backPhoto: false, verified: false, amount: 0, food: "any", since: "" };
  const own = (name, moment, more) => ({ ...base, name, included: true, custom: true, moment, amountText: "", photoId: null, ...more });
  const known = (name, amount, more) => ({ ...base, name, amount, included: true, ...more });
  const items = {
    magnesium: known("甘氨酸镁", 3), omega: known("鱼油", 2, { food: "with" }), multivitamin: known("复合维生素", 1), biosil: known("BioSil", 1), theanine: known("茶氨酸", 1),
    "extra-1": own("维生素D3", "morning", { verified: true, amountText: "1 粒", food: "with" }), "extra-2": own("维生素K2", "morning"),
  };
  const more = ["钙", "维生素C", "维生素B族", "维生素B12", "维生素E", "叶酸", "铁", "锌", "益生菌", "辅酶Q10", "叶黄素", "氨糖", "褪黑素", "胶原蛋白", "磷虾油", "护肝片", "奶蓟"];
  more.forEach((name, i) => { items[`extra-${i + 3}`] = own(name, "morning"); });
  if (detail) {
    const label = { database: "NIH DSLD", labelId: 241889, version: { entered: 2021, offMarket: true, dataDate: "2026-01-10", dataHash: null }, retrievedOn: "2026-12-23", facts: { brand: "BioAstin", name: "BioAstin 12 mg", count: 75, form: "软胶囊", size: null, own: [], inside: ["ax"] }, others: [] };
    for (const id of Object.keys(items)) if (id.startsWith("extra-")) delete items[id];
    more.length = 0;
    items.multivitamin.verified = true;
    items["extra-1"] = own("维生素D3 + K2", "morning");
    items["extra-2"] = own("BioAstin 虾青素", "afternoon", { label });
    items["extra-3"] = own("没认出的一瓶", "evening", { seen: { brand: null, ids: [], own: [], inside: [], unnamed: true, named: "没认出的一瓶" } });
  }
  const extras = Object.values(items).filter((x) => x.custom).map((x) => x.name);
  const plans = Object.fromEntries(Object.keys(items).map((id) => [id, { schedule: [{ from: since, rule: { kind: "daily" }, source: "me" }] }]));
  localStorage.setItem(key, JSON.stringify({ onboarded: true, routineSince: since, photo: "none", who: "me", items, extras, profile: { remindersOn: false, plans }, intake: { [today]: {} } }));
  if (again) location.replace("/");
}

const fileFor = (path) => {
  const clean = normalize(decodeURIComponent(path)).replace(/^(\.\.[/\\])+/, "");
  const bottle = clean.startsWith("/assets/products/") ? join(root, "public", clean) : null;
  return [bottle, join(www, clean), join(www, `${clean}.html`), join(www, clean, "index.html")].find((f) => f && existsSync(f) && statSync(f).isFile());
};

createServer((req, res) => {
  const { pathname } = new URL(req.url, "http://x");
  /* No service worker here: it would keep an old build. */
  const file = pathname === "/sw.js" ? null : fileFor(pathname);
  if (!file) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
  if (extname(file) !== ".html") return createReadStream(file).pipe(res);
  res.end(readFileSync(file, "utf8").replace("<head>", `<head><script>(${seed})(${detail})</script>`));
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
