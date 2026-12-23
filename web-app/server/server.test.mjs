import assert from "node:assert/strict";
import { test } from "node:test";
import { allowedEndpoint, deviceOf, due, messageFor } from "./rules.mjs";
import { b64, encrypt, signature, unb64 } from "./webpush.mjs";

test("the encryption gives the example of RFC 8291, byte for byte", async () => {
  const pub = unb64("BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8");
  const jwk = { kty: "EC", crv: "P-256", x: b64(pub.slice(1, 33)), y: b64(pub.slice(33)), ext: true };
  const alg = { name: "ECDH", namedCurve: "P-256" };
  const pair = { publicKey: await crypto.subtle.importKey("jwk", jwk, alg, true, []), privateKey: await crypto.subtle.importKey("jwk", { ...jwk, d: "yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw" }, alg, true, ["deriveBits"]) };
  const out = await encrypt("When I grow up, I want to be a watermelon", "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4", "BTBZMqHH6r4Tts7J_aSIgg", { pair, salt: unb64("DGv6ra1nlYgDCS1FRnbzlw") });
  assert.equal(b64(out), "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN");
});

test("the signature is one the push service can check, for its own address only", async () => {
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const publicKey = b64(await crypto.subtle.exportKey("raw", pair.publicKey)), privateKey = (await crypto.subtle.exportKey("jwk", pair.privateKey)).d;
  const head = await signature("https://web.push.apple.com/abc", { publicKey, privateKey, subject: "https://example.org" });
  const [, h, p, s] = /^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=/.exec(head);
  assert.ok(await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pair.publicKey, unb64(s), new TextEncoder().encode(`${h}.${p}`)));
  assert.equal(JSON.parse(atob(p.replace(/-/g, "+").replace(/_/g, "/"))).aud, "https://web.push.apple.com");
});

const now = 29_000_000;
const ok = { endpoint: "https://web.push.apple.com/x", p256dh: "B".repeat(87), auth: "a".repeat(22), times: [now + 5, now + 1, now + 5] };
test("only a push address and times are accepted", () => {
  assert.deepEqual(deviceOf(ok, now).times, [now + 1, now + 5]);
  for (const bad of [{ ...ok, name: "鱼油" }, { ...ok, times: ["鱼油"] }, { ...ok, times: [now + 1e6] }, { ...ok, endpoint: "https://example.org/x" }, { ...ok, auth: "" }, null, []]) assert.equal(deviceOf(bad, now), null);
});
test("no other address can be called", () => {
  for (const u of ["http://web.push.apple.com/x", "https://web.push.apple.com.evil.org/x", "https://127.0.0.1/x", "https://web.push.apple.com:8443/x", "https://evilpush.apple.com/x"]) assert.equal(allowedEndpoint(u), false, u);
  assert.ok(allowedEndpoint("https://fcm.googleapis.com/fcm/send/x"));
});
test("at most one push at a time, never an old one", () => {
  assert.deepEqual(due([now - 60, now, now + 60], now), { send: now, left: [now + 60] });
  assert.deepEqual(due([now - 60], now), { send: null, left: [] });
  assert.deepEqual(due([now + 1], now), { send: null, left: [now + 1] });
});
test("the message names nobody and nothing", () => {
  const { notification: n } = messageFor(now, "https://x.org");
  assert.deepEqual([n.title, n.body, n.navigate], ["记得咩？", "该看看今天的安排啦", `https://x.org/?r=${now}`]);
});
