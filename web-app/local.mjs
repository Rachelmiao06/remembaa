// The whole web app on this Mac: the pages, and the push server with its clock, exactly as they would run at Cloudflare. No account.
// usage: node web-app/local.mjs [port]. Only reachable from this Mac. TEST_PUSH_ORIGIN lets a check play the push service.
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)), port = process.argv[2] ?? "3231";
const env = { ...process.env, WRANGLER_SEND_METRICS: "false", CI: "1" };
const extra = process.env.TEST_PUSH_ORIGIN ? ["--var", `TEST_PUSH_ORIGIN:${process.env.TEST_PUSH_ORIGIN}`] : [];
const kids = [
  ["dev", "-c", "wrangler.push.json", "--ip", "127.0.0.1", "--port", String(Number(port) + 1), "--inspector-port", "0", ...extra],
  ["pages", "dev", "www", "--ip", "127.0.0.1", "--port", port, "--service", "PUSH=jidemie-push", "--compatibility-date", "2026-12-01", "--inspector-port", "0"],
].map((a) => spawn(join(here, "node_modules/.bin/wrangler"), a, { cwd: here, env, stdio: ["pipe", "inherit", "inherit"] }));
const stop = () => { kids.forEach((k) => k.kill()); process.exit(); };
process.on("SIGINT", stop); process.on("SIGTERM", stop);
kids.forEach((k) => k.on("exit", stop));
