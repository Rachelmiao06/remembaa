// The app with four example supplements already in it, to look at the reading without touching anybody's own list.
// usage: npm run build:web, then node scripts/reading-example.mjs [port]. Only reachable from this Mac. Its address is another
// origin than the real preview, so the browser keeps the two lists apart. It fills in the example only where nothing is stored yet;
// open /?example to start the example over. The bottle pictures come from public/assets/products and are never published.
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url))), www = join(root, "web-app/www"), port = Number(process.argv[2] ?? 3251);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".txt": "text/plain; charset=utf-8", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon", ".wasm": "application/wasm" };

/* Runs in the page before the app. */
function seed() {
  const key = "pill-reminder-prototype-v1", again = new URLSearchParams(location.search).has("example");
  if (localStorage.getItem(key) && !again) return;
  const now = new Date(), day = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const today = day(now), since = day(new Date(now.getTime() - 3 * 864e5));
  const base = { sure: true, backPhoto: false, verified: false, amount: 0, food: "any", since: "" };
  const own = (name, moment, more) => ({ ...base, name, included: true, custom: true, moment, amountText: "", photoId: null, ...more });
  const off = (name) => ({ ...base, name, amount: 1, included: false });
  const items = {
    magnesium: { ...base, name: "甘氨酸镁", amount: 3, included: true }, omega: { ...base, name: "鱼油", amount: 2, food: "with", included: true },
    multivitamin: off("复合维生素"), biosil: off("BioSil"), theanine: off("茶氨酸"),
    "extra-1": own("维生素D3", "morning", { verified: true, amountText: "1 粒", food: "with" }), "extra-2": own("维生素K2", "morning"),
  };
  const plans = Object.fromEntries(["magnesium", "omega", "extra-1", "extra-2"].map((id) => [id, { schedule: [{ from: since, rule: { kind: "daily" }, source: "me" }] }]));
  localStorage.setItem(key, JSON.stringify({ onboarded: true, routineSince: since, photo: "none", who: "me", items, extras: ["维生素D3", "维生素K2"], profile: { remindersOn: false, plans }, intake: { [today]: {} } }));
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
  res.end(readFileSync(file, "utf8").replace("<head>", `<head><script>(${seed})()</script>`));
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
