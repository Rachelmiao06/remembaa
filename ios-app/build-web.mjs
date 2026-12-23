// Turns the web app into files the iPhone app carries inside it: `npm run build:ios`.
// It works on a copy in the temporary folder, so the normal `next build` and every page stay as they are.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = dirname(here);
const work = join(realpathSync(tmpdir()), "jidemie-ios-web");
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: "inherit" });

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
/* -c: a copy that shares the disk space until something changes. */
for (const f of ["node_modules", "src", "public", "data", "package.json", "tsconfig.json"]) run("cp", ["-Rc", join(root, f), join(work, f)]);

/* Pages the app has no use for: the earlier screens, the tools, the calendar file (it needs a server) and old addresses. */
for (const p of ["old", "preview", "draft", "compare", "today-2", "journal-2", "onboarding-2", "alarm-poc", "manifest.ts"]) rmSync(join(work, "src/app", p), { recursive: true, force: true });
/* Research material, not used by any screen. */
for (const p of ["assets/bg-eval", "assets/dsld-demo"]) rmSync(join(work, "public", p), { recursive: true, force: true });

/* A page made once cannot have a title per step. The app shows no title bar. */
writeFileSync(join(work, "src/app/onboarding/page.tsx"), `import { Suspense } from "react";
import { Onboarding2 } from "@/features/onboarding2/Onboarding2";

export default function Page() {
  return <Suspense fallback={null}><Onboarding2 /></Suspense>;
}
`);
writeFileSync(join(work, "src/app/journal/page.tsx"), `import { Suspense } from "react";
import { Journal2 } from "@/features/journal2/Journal2";
import { Entry } from "@/features/shell/Entry";

export default function Page() {
  return <Suspense fallback={null}><Entry><Journal2 /></Entry></Suspense>;
}
`);
writeFileSync(join(work, "next.config.ts"), `import type { NextConfig } from "next";
const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  turbopack: { root: ${JSON.stringify(work)}, rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};
export default config;
`);
run("node_modules/.bin/next", ["build"], work);

const www = join(here, "www");
rmSync(www, { recursive: true, force: true });
cpSync(join(work, "out"), www, { recursive: true });
for (const f of ["index.html", "journal.html", "onboarding.html"]) if (!existsSync(join(www, f))) throw new Error(`${f} is missing from the build`);
if (!existsSync(join(here, "node_modules"))) run("npm", ["ci", "--no-fund", "--no-audit"], here);
run("npx", ["cap", "sync", "ios"], here);
