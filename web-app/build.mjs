// The web app to put on the home screen: `npm run build:web`. Works on a copy in the temporary folder, like ios-app/build-web.mjs,
// so the normal `next build` and the iPhone app stay as they are. The result, web-app/www, is plain files plus sw.js.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir, tmpdir, userInfo } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = dirname(here);
const work = join(realpathSync(tmpdir()), "jidemie-web-app");
const run = (cmd, args, cwd, env = {}) => execFileSync(cmd, args, { cwd, stdio: "inherit", env: { ...process.env, ...env } });

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
for (const f of ["node_modules", "src", "public", "data", "package.json", "tsconfig.json"]) run("cp", ["-Rc", join(root, f), join(work, f)]);
/* The earlier screens, the tools and old addresses. The calendar file is made by the server (server/worker.mjs). */
for (const p of ["old", "preview", "draft", "compare", "today-2", "journal-2", "onboarding-2", "alarm-poc/calendar"]) rmSync(join(work, "src/app", p), { recursive: true, force: true });
/* Research material; the photos of real bottles, and the shop pictures, which nobody gave permission to publish. */
for (const p of ["assets/bg-eval", "assets/dsld-demo", "assets/supplements", "assets/products"]) rmSync(join(work, "public", p), { recursive: true, force: true });

/* In their place the drawn bottles, and the sheep on the browser tab. */
const sharp = createRequire(join(root, "package.json"))("sharp");
mkdirSync(join(work, "public/assets/products"), { recursive: true });
const BOTTLES = ["multivitamin", "omega", "biosil", "magnesium", "theanine"];
for (const id of BOTTLES) await sharp(join(here, "bottles", `${id}.svg`)).webp({ quality: 90 }).toFile(join(work, "public/assets/products", `${id}.webp`));
rmSync(join(work, "src/app/favicon.ico"));
/* An iPhone that could not get the icon named in the page looks here, and else shows the first letter of the name. */
for (const n of ["", "-precomposed"]) cpSync(join(root, "public/assets/icons/icon-180.png"), join(work, `public/apple-touch-icon${n}.png`));
const tab = await sharp(join(root, "public/assets/icons/icon-192.png")).resize(48).png().toBuffer();
const head = Buffer.alloc(22);
head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4); head[6] = head[7] = 48; head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(tab.length, 14); head.writeUInt32LE(22, 18);
writeFileSync(join(work, "public/favicon.ico"), Buffer.concat([head, tab]));

/* A page made once cannot have a title per step. */
writeFileSync(join(work, "src/app/onboarding/page.tsx"), `import { Suspense } from "react";
import { Onboarding2 } from "@/features/onboarding2/Onboarding2";

export default function Page() {
  return <Suspense fallback={null}><Onboarding2 /></Suspense>;
}
`);
writeFileSync(join(work, "src/app/journal/page.tsx"), `import { Suspense } from "react";
import { Journal2 } from "@/features/journal2/Journal2";
import { Entry } from "@/features/shell/Entry";

export const metadata = { title: "我的手记" };
export default function Page() {
  return <Suspense fallback={null}><Entry><Journal2 /></Entry></Suspense>;
}
`);
/* A plain file here; the normal build decides this by itself. */
writeFileSync(join(work, "src/app/manifest.ts"), `${readFileSync(join(root, "src/app/manifest.ts"), "utf8")}export const dynamic = "force-static";\n`);
writeFileSync(join(work, "next.config.ts"), `import type { NextConfig } from "next";
const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  turbopack: { root: ${JSON.stringify(work)}, rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};
export default config;
`);
run("node_modules/.bin/next", ["build"], work, { NEXT_PUBLIC_WEB_PUSH: "1", NEXT_PUBLIC_DRAWN_BOTTLES: "1" });

const www = join(here, "www");
rmSync(www, { recursive: true, force: true });
cpSync(join(work, "out"), www, { recursive: true });
for (const f of ["index.html", "journal.html", "onboarding.html", "alarm-poc.html", "manifest.webmanifest"]) if (!existsSync(join(www, f))) throw new Error(`${f} is missing from the build`);

const files = readdirSync(www, { recursive: true }).map(String).filter((f) => statSync(join(www, f)).isFile() && !f.endsWith(".DS_Store")).sort();
/* Everything here can be read by anyone. A picture that is not on this list, or a trace of this Mac or its owner, stops the build. */
const PICTURES = new Set(["favicon.ico", "apple-touch-icon.png", "apple-touch-icon-precomposed.png", "assets/app-icon.png", ...[180, 192, 512].map((n) => `assets/icons/icon-${n}.png`), ...BOTTLES.map((id) => `assets/products/${id}.webp`)]);
const stray = files.filter((f) => /\.(jpe?g|png|webp|gif|svg|ico|heic|avif|bmp|tiff?|mp4|mov|pdf|map|md|csv|json|env)$/i.test(f) && !PICTURES.has(f) && !/^fonts\/.*LICENSE\.md$/.test(f));
if (stray.length) throw new Error(`Not approved for the public: ${stray.join(", ")}`);
/* The page tells the photo reader which files to load, behind a "#" in its address. Safari drops that part when the app's own helper (sw.js) answers, and the first
   reading failed on an iPhone. Behind a "?" it arrives; the reader looks in both places. */
let moved = 0;
for (const f of files.filter((x) => x.endsWith(".js"))) {
  const text = readFileSync(join(www, f), "utf8");
  const to = text.replace(/(\w+)\.hash="#params="\+encodeURIComponent\((\w+)\)/g, (_, url, value) => { moved++; return `${url}.searchParams.set("params",${value})`; });
  if (to !== text) writeFileSync(join(www, f), to);
}
if (!moved) throw new Error("The start of the photo reader looks different: check that it still works on an iPhone");
const git = (key) => { try { return execFileSync("git", ["config", key], { cwd: root, encoding: "utf8" }).trim(); } catch { return ""; } };
const secret = existsSync(join(here, ".dev.vars")) ? /^VAPID_PRIVATE=(.+)$/m.exec(readFileSync(join(here, ".dev.vars"), "utf8"))?.[1] : "";
const PRIVATE = [homedir(), work, git("user.name"), git("user.email"), userInfo().username.length > 3 ? userInfo().username : "", secret, "media-amazon", "owner's bottle", "owner's photo"].filter(Boolean).map((x) => x.toLowerCase());
for (const f of files) {
  const text = readFileSync(join(www, f)).toString("latin1").toLowerCase();
  const n = PRIVATE.findIndex((x) => text.includes(x));
  if (n >= 0) throw new Error(`Private text number ${n} is in ${f}`);
}
const hash = (f) => createHash("sha256").update(readFileSync(join(www, f))).digest("hex");
/** Fetched later: photo reading, the product index, and their code. */
const isLarge = (f) => f.startsWith("ocr/") || f.startsWith("data/") || f.endsWith(".wasm");
/** onnxruntime brings its full engine along; the reader uses our small one (ocr/engine.wasm.gz), so nobody has to fetch it. */
const isSpare = (f) => /ort-wasm.*\.wasm$/.test(f);
const address = (f) => (f === "index.html" ? "/" : `/${f.replace(/\.html$/, "")}`);
const large = files.filter((f) => isLarge(f) && !isSpare(f)).map((f) => `${address(f)}?v=${hash(f).slice(0, 8)}`);
const core = files.filter((f) => !isLarge(f) && !/^(404|_not-found)|\.txt$/.test(f) || /^(index|journal|onboarding|alarm-poc)\.txt$/.test(f)).map(address);
const version = createHash("sha256").update(files.map((f) => f + hash(f)).join() + readFileSync(join(here, "sw.js"))).digest("hex").slice(0, 12);
writeFileSync(join(www, "sw.js"), readFileSync(join(here, "sw.js"), "utf8").replace("__VERSION__", version).replace("__CORE__", JSON.stringify(core)).replace("__LARGE__", JSON.stringify(large)));

/* Hidden from search engines, and the pages may talk to nothing but their own address. */
writeFileSync(join(www, "_headers"), `/*
  X-Robots-Tag: noindex, nofollow
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' data: blob:; worker-src 'self' blob:; form-action 'self'; base-uri 'self'; frame-ancestors 'none'
/_next/static/*
  Cache-Control: public, max-age=31536000, immutable
${["/assets/icons/*", "/apple-touch-icon.png", "/apple-touch-icon-precomposed.png"].map((x) => `${x}\n  Cache-Control: public, max-age=604800`).join("\n")}
/sw.js
  Cache-Control: no-cache
`);
/* Everything else is a plain file and never wakes the server, which keeps it free. */
writeFileSync(join(www, "_routes.json"), JSON.stringify({ version: 1, include: ["/api/*", "/alarm-poc/calendar"], exclude: [] }));
cpSync(join(here, "pages/_worker.js"), join(www, "_worker.js"));

const mb = (list) => (list.reduce((n, f) => n + statSync(join(www, f)).size, 0) / 1e6).toFixed(1);
console.log(`version ${version}: ${core.length} files (${mb(files.filter((f) => core.includes(address(f))))} MB) at once, ${large.length} (${mb(files.filter((f) => isLarge(f) && !isSpare(f)))} MB) later; all in ${relative(root, www)}`);
