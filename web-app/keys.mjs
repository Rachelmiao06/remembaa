// Makes the pair of keys the push server signs with, once, into .dev.vars (not in git, never printed).
// Every phone's push address belongs to this pair: with other keys each phone has to sign up again, which it does when the app is opened.
import { existsSync, writeFileSync } from "node:fs";
const file = new URL(".dev.vars", import.meta.url);
if (existsSync(file)) { console.log("web-app/.dev.vars is there already. Nothing changed."); process.exit(0); }
const { subtle } = globalThis.crypto;
const pair = await subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]);
const pub = Buffer.from(await subtle.exportKey("raw", pair.publicKey)).toString("base64url");
writeFileSync(file, `VAPID_PUBLIC=${pub}\nVAPID_PRIVATE=${(await subtle.exportKey("jwk", pair.privateKey)).d}\nVAPID_SUBJECT=https://example.org\n`, { mode: 0o600 });
console.log("Keys written to web-app/.dev.vars");
