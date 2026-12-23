// Puts made-up records into the app on a booted simulator, by way of the saved copy the app restores from.
// node ios-app/checks/seed.mjs <device> <minutes until breakfast's group> [unchecked] [names|nothing] [off] [setup]
// off: reminders were never set up. setup: the first-time flow is still open, on its last step.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { routineItems } from "../../src/lib/day.ts";
import { dateKey } from "../../src/lib/intake.ts";
import { confirmPatch } from "../../src/lib/planning-view.ts";
import { hydrate } from "../../src/lib/store.ts";
import { withLock } from "../../src/native/plan.ts";

const [device, minutes, ...flags] = process.argv.slice(2);
const now = new Date();
const today = dateKey(now);
const t = new Date(now.getTime() + (Number(minutes) - 30) * 60_000);
const breakfast = `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
let s = hydrate({ onboarded: true, routineSince: today, who: "other", callName: "妈咪", breakfast }, today);
const set = (id, patch) => { s = { ...s, items: { ...s.items, [id]: { ...s.items[id], ...patch } } }; };
for (const id of ["omega", "multivitamin", "magnesium", "theanine"]) set(id, { sure: true, verified: true });
if (flags.includes("unchecked")) set("omega", { verified: false });
set("biosil", { included: false });
s = { ...s, profile: { ...s.profile, remindersOn: !flags.includes("off"), ...(flags.includes("off") ? {} : withLock(flags.find((f) => f === "names" || f === "nothing") ?? "amounts")), ...confirmPatch(s, routineItems(s).map((x) => x.id), "daily", today) } };

if (flags.includes("setup")) s = { ...s, onboarded: false, routineSince: null, setupStep: "routine" };

const sim = (...a) => execFileSync("xcrun", ["simctl", ...a], { encoding: "utf8" }).trim();
try { sim("terminate", device, "dev.jidemie.app"); } catch { /* not running */ }
const folder = `${sim("get_app_container", device, "dev.jidemie.app", "data")}/Library/Application Support`;
mkdirSync(folder, { recursive: true });
writeFileSync(`${folder}/records-copy.json`, JSON.stringify({ rev: Math.floor(Date.now() / 1000), raw: JSON.stringify(s) }));
console.log(`breakfast ${breakfast}, first reminder about ${minutes} min from now`);
