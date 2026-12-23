// What the push server accepts, keeps and sends. Pure, so it can be tested without Cloudflare.

/** Push services of the browsers. Nothing else may be written to, or this server could be used to call any address. */
const SERVICES = [/^web\.push\.apple\.com$/, /\.push\.apple\.com$/, /^fcm\.googleapis\.com$/, /^jmt17\.google\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];
export const MAX_TIMES = 400;
/** A reminder this late is not sent any more: it would speak of a time that is over. */
export const TOO_LATE = 15;
/** How long the push service may hold it for a phone without a connection. */
export const TTL = 45 * 60;

export function allowedEndpoint(url, extra = "") {
  let u;
  try { u = new URL(url); } catch { return false; }
  if (extra && u.origin === extra) return true;
  return u.protocol === "https:" && !u.port && !u.username && SERVICES.some((s) => s.test(u.hostname));
}

/** The device as it is kept, or null. Anything that is not asked for is refused, so that no name or amount can end up here. */
export function deviceOf(body, now, extra) {
  if (!body || typeof body !== "object" || Object.keys(body).some((k) => !["endpoint", "p256dh", "auth", "times"].includes(k))) return null;
  const { endpoint, p256dh, auth, times } = body;
  if (typeof endpoint !== "string" || endpoint.length > 1000 || !allowedEndpoint(endpoint, extra)) return null;
  if (!/^[\w-]{87}=?$/.test(p256dh ?? "") || !/^[\w-]{22}(==)?$/.test(auth ?? "")) return null;
  if (!Array.isArray(times) || times.length > MAX_TIMES || !times.every((t) => Number.isInteger(t) && t > now - 1440 && t < now + 60 * 1440)) return null;
  return { sub: { endpoint, p256dh, auth }, times: [...new Set(times)].sort((a, b) => a - b) };
}

/** What to do at `now`: at most one push, for the newest time that has come, and what stays. */
export function due(times, now) {
  const come = times.filter((t) => t <= now);
  const newest = come.at(-1);
  return { send: newest !== undefined && now - newest <= TOO_LATE ? newest : null, left: times.filter((t) => t > now) };
}

/**
 * The words the system shows by itself when the app's own code cannot run. They are the same for everyone and name nothing.
 * `mutable`: the app's code may put its own words in place, made on the phone. The time in the address is how it knows which.
 */
export const messageFor = (at, origin) => ({
  web_push: 8030, mutable: true, at,
  notification: { title: "记得咩？", body: at === "test" ? "这是一条试发的提醒，不会记录任何东西。" : "该看看今天的安排啦", lang: "zh-CN", navigate: at === "test" ? `${origin}/` : `${origin}/?r=${at}`, silent: false },
});
