// One Web Push message, by the standards alone (RFC 8291, 8188, 8292). Runs in Cloudflare Workers and in Node.
const enc = new TextEncoder();
const S = globalThis.crypto.subtle;
export const b64 = (u) => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const join = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let i = 0; for (const p of parts) { out.set(p, i); i += p.length; } return out; };
const EC = { name: "ECDH", namedCurve: "P-256" };

async function hkdf(salt, secret, info, length) {
  const key = await S.importKey("raw", secret, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await S.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, length * 8));
}

/** The body, readable only by the browser that made `p256dh` and `auth`. `fixed` is for the test against the RFC's own example. */
export async function encrypt(text, p256dh, auth, fixed) {
  const theirs = unb64(p256dh);
  const pair = fixed?.pair ?? await S.generateKey(EC, true, ["deriveBits"]);
  const mine = new Uint8Array(await S.exportKey("raw", pair.publicKey));
  const shared = new Uint8Array(await S.deriveBits({ name: "ECDH", public: await S.importKey("raw", theirs, EC, false, []) }, pair.privateKey, 256));
  const ikm = await hkdf(unb64(auth), shared, join(enc.encode("WebPush: info\0"), theirs, mine), 32);
  const salt = fixed?.salt ?? crypto.getRandomValues(new Uint8Array(16));
  const cek = await S.importKey("raw", await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]);
  const iv = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const sealed = new Uint8Array(await S.encrypt({ name: "AES-GCM", iv }, cek, join(enc.encode(text), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, mine.length]), mine, sealed);
}

/** Says to the push service who sends: only the holder of this key can write to an address made with it. */
export async function signature(endpoint, vapid, now = Date.now()) {
  const pub = unb64(vapid.publicKey);
  const key = await S.importKey("jwk", { kty: "EC", crv: "P-256", x: b64(pub.slice(1, 33)), y: b64(pub.slice(33, 65)), d: vapid.privateKey }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const part = (o) => b64(enc.encode(JSON.stringify(o)));
  const head = `${part({ typ: "JWT", alg: "ES256" })}.${part({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: vapid.subject })}`;
  return `vapid t=${head}.${b64(await S.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(head)))}, k=${vapid.publicKey}`;
}

export async function send({ endpoint, p256dh, auth }, message, { vapid, ttl, fetcher = fetch }) {
  return fetcher(endpoint, {
    method: "POST",
    headers: { Authorization: await signature(endpoint, vapid), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: String(ttl), Urgency: "high" },
    body: await encrypt(JSON.stringify(message), p256dh, auth),
  });
}
